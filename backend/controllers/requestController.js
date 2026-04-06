/**
 * requestController.js
 * Core workflow: image upload → AI score → price estimation → collector matching → bidding.
 */

const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const Request = require('../models/Request');
const Offer = require('../models/Offer');
const PickupSchedule = require('../models/PickupSchedule');
const Collector = require('../models/Collector');
const Device = require('../models/Device');
const { analyzeImage } = require('../services/aiService');
const { validateIMEI } = require('../services/imeiService');
const { estimatePrice } = require('../utils/priceEstimator');
const determineCategory = require('../utils/determineCategory');
const { REQUEST_STATUS, OFFER_STATUS } = require('../config');

// Multer — in-memory storage (buffer forwarded to AI service)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are accepted.'));
    }
    cb(null, true);
  },
});

// ─── POST /api/requests/analyze ──────────────────────────────────────────────
// Step 1: Upload image → get damage score + price estimate (no DB write yet)
const analyzeDevice = async (req, res) => {
  console.log("USE_DUMMY_AI:", process.env.USE_DUMMY_AI);

  if (process.env.USE_DUMMY_AI === 'true') {
    console.log("Using dummy AI response");

    return res.json({
      success: true,
      data: {
        damageLevel: 'Moderate',
        estimatedValue: 4500,
        confidence: 0.87,
        issues: ['Screen scratches', 'Minor dents'],
      },
    });
  }

  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Image file is required.' });
  }

  const { brand, model } = req.body;
  if (!brand || !model) {
    return res.status(400).json({ success: false, message: 'brand and model are required.' });
  }

  // Forward to AI service
  const { damageScore, confidence } = await analyzeImage(req.file.buffer, req.file.originalname);

  // Price estimation
  const pricing = estimatePrice(brand, model, damageScore);

  res.json({
    success: true,
    analysis: {
      damageScore,
      confidence,
      brand,
      model,
      ...pricing,
    },
  });
};

// ─── POST /api/requests ───────────────────────────────────────────────────────
// Step 2: Persist request, run matching
const createRequest = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Image file is required.' });
  }

  const { brand, model, city, imei, workingCondition } = req.body;

  // Validate required fields
  if (!brand || !model || !city || !imei) {
    return res.status(400).json({ success: false, message: 'brand, model, city, and imei are required.' });
  }

  // IMEI validation
  const imeiResult = validateIMEI(imei);
  if (!imeiResult.valid) {
    return res.status(422).json({ success: false, message: imeiResult.reason });
  }

  // AI analysis
  const damageScore = req.body.damageScore || 75;
  const confidence = req.body.confidence || 0.85;

  // Get device info from MongoDB Device model
  const device = await Device.findOne({
    brand: brand.toLowerCase(),
    model: model.toLowerCase(),
  });

  if (!device) {
    return res.status(400).json({
      success: false,
      message: 'Device not supported',
    });
  }

  const { basePrice, launchYear } = device;

  // Price estimation
  const pricing = estimatePrice(brand, model, damageScore);

  // Simulate image storage reference (in production: upload to S3/Supabase Storage)
  const imageRef = `uploads/${uuidv4()}_${req.file.originalname}`;

  // Normalize working condition for category determination
  let normalizedWorking = workingCondition;

  if (workingCondition === "Fully working") normalizedWorking = true;
  else if (workingCondition === "Not working") normalizedWorking = false;

  // Compute category based on working condition and damage score
  const category = determineCategory(normalizedWorking, damageScore);

  // Debug logging
  console.log("DEBUG CATEGORY:", {
    workingCondition,
    damageScore,
    category
  });

  if (!category) {
    return res.status(400).json({
      success: false,
      message: "This device is suitable for reuse and not eligible for scrap."
    });
  }

  if (!["PARTS", "E_WASTE"].includes(category)) {
    return res.status(400).json({
      success: false,
      message: "Invalid category generated"
    });
  }

  // Collector matching
  const collectors = await Collector.find({
    city: city.toLowerCase().trim(),
    categories: { $in: [category] },
    isActive: true
  }).limit(20);

  // Debug logging for matching
  console.log("MATCHING DEBUG:", {
    city,
    category,
    collectorsFound: collectors.length
  });

  const matchedCollectorIds = collectors.map(c => c._id);

  // Multi-factor price estimation
  const currentYear = new Date().getFullYear();
  const age = currentYear - launchYear;

  // Age factor
  let ageFactor = 0.4;
  if (age <= 1) ageFactor = 0.9;
  else if (age <= 2) ageFactor = 0.75;
  else if (age <= 3) ageFactor = 0.6;

  // Damage factor
  const damageFactor = 1 - (damageScore / 100);

  // Category factor
  let categoryFactor = 0.7;
  if (category === "PARTS") categoryFactor = 0.4;
  else if (category === "E_WASTE") categoryFactor = 0.2;

  // Final estimated price
  const estimatedPrice = Math.round(
    basePrice * ageFactor * damageFactor * categoryFactor
  );

  // Range ±20%
  const estimatedPriceLower = Math.round(estimatedPrice * 0.8);
  const estimatedPriceUpper = Math.round(estimatedPrice * 1.2);

  // Set default status
  let status = "PENDING_OFFERS";

  // Persist request
  const newRequest = await Request.create({
    userId: req.user.id,
    brand,
    model,
    city,
    imei,
    workingCondition,
    category,
    imageRef,
    damageScore,
    aiConfidence: confidence,
    basePrice,
    estimatedPrice,
    estimatedPriceLower,
    estimatedPriceUpper,
    launchYear,
    status,
    matchedCollectorIds
  });

  res.status(201).json({
    success: true,
    request: newRequest,
    matchedCollectorsCount: matchedCollectorIds.length,
  });
};

// ─── GET /api/requests ────────────────────────────────────────────────────────
const getUserRequests = async (req, res) => {
  const requests = await Request.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .populate('selectedOfferId')
    .lean();
  res.json({ success: true, requests });
};

// ─── GET /api/requests/:id ────────────────────────────────────────────────────
const getRequestById = async (req, res) => {
  const request = await Request.findById(req.params.id)
    .populate('userId', 'fullName email phone')
    .populate('selectedOfferId')
    .lean();

  if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });

  // Authorization: request owner OR matched collector
  const isOwner = request.userId._id.toString() === req.user._id.toString();
  const collector = await Collector.findOne({ userId: req.user._id });
  const isMatchedCollector = collector && request.matchedCollectorIds.some(
    (id) => id.toString() === collector._id.toString()
  );

  if (!isOwner && !isMatchedCollector) {
    return res.status(403).json({ success: false, message: 'Access denied.' });
  }

  // Fetch offers
  const offers = await Offer.find({ requestId: request._id })
    .populate({ path: 'collectorId', populate: { path: 'userId', select: 'fullName email phone' } })
    .lean();

  res.json({ success: true, request, offers });
};

// ─── POST /api/requests/:id/offers ───────────────────────────────────────────
// Collector submits an offer
const submitOffer = async (req, res) => {
  const { price, notes } = req.body;
  if (!price || price <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Price must be a positive number',
    });
  }

  const request = await Request.findById(req.params.id);
  if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });

  if (request.status !== REQUEST_STATUS.PENDING_OFFERS) {
    throw new Error('This request is no longer accepting offers.');
  }

  const collector = await Collector.findOne({ userId: req.user._id });
  if (!collector) return res.status(404).json({ success: false, message: 'Collector profile not found.' });

  // Ensure collector is matched
  if (!request.matchedCollectorIds.some((id) => id.toString() === collector._id.toString())) {
    return res.status(403).json({ success: false, message: 'You are not matched to this request.' });
  }

  // Check for existing offer
  const existing = await Offer.findOne({
    requestId: request._id,
    collectorId: collector._id
  });

  if (existing) {
    return res.status(400).json({
      success: false,
      message: "You have already submitted an offer for this request."
    });
  }

  const offer = await Offer.create({
    requestId: request._id,
    collectorId: collector._id,
    price,
    notes,
  });

  // Update request status
  request.status = "PENDING_OFFERS";
  await request.save();

  // Increment collector's offer count
  await Collector.findByIdAndUpdate(collector._id, { $inc: { totalOffersSubmitted: 1 } });

  res.status(201).json({ success: true, offer });
};

// ─── POST /api/requests/:id/submit-offer ─────────────────────────────────────
// New simplified offer submission endpoint
const submitOfferNew = async (req, res) => {
  const { id } = req.params;
  const { price, message } = req.body;

  // Check if collector is matched to this request
  const request = await Request.findById(id);
  if (!request) {
    return res.status(404).json({
      success: false,
      message: "Request not found."
    });
  }

  if (!request.matchedCollectorIds.includes(req.user.id)) {
    return res.status(403).json({
      success: false,
      message: "You are not matched to this request."
    });
  }

  if (request.status !== "PENDING_OFFERS") {
    return res.status(400).json({
      success: false,
      message: "This request is no longer accepting offers."
    });
  }

  const offer = await Offer.create({
    requestId: id,
    collectorId: req.user.id,
    price,
    message,
  });

  res.status(201).json({
    success: true,
    offer,
  });
};

// ─── POST /api/requests/:id/accept-offer ─────────────────────────────────────
// User accepts one offer
const acceptOffer = async (req, res) => {
  const { offerId } = req.body;
  if (!offerId) return res.status(400).json({ success: false, message: 'offerId is required.' });

  const request = await Request.findById(req.params.id);
  if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });

  if (request.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Only the request owner can accept offers.' });
  }

  if (request.status !== REQUEST_STATUS.OFFERS_RECEIVED) {
    return res.status(409).json({ success: false, message: 'No offers to accept or offer already accepted.' });
  }

  const offer = await Offer.findById(offerId);
  if (!offer || offer.requestId.toString() !== request._id.toString()) {
    return res.status(404).json({ success: false, message: 'Offer not found for this request.' });
  }

  // Verify ownership
  if (request.userId.toString() !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: "Unauthorized"
    });
  }

  // Update request status and selected offer
  request.status = "ACCEPTED";
  request.selectedOfferId = offer._id;
  await request.save();

  // Reject other offers
  await Offer.updateMany(
    { requestId: request._id, _id: { $ne: offer._id } },
    { status: "REJECTED" }
  );

  // Accept the selected offer
  offer.status = "ACCEPTED";
  await offer.save();

  // Increment collector's offer count
  await Collector.findByIdAndUpdate(offer.collectorId, { $inc: { totalOffersAccepted: 1 } });

  res.json({ success: true, message: 'Offer accepted. Proceed to schedule pickup.' });
};

// ─── POST /api/requests/:id/schedule-pickup ──────────────────────────────────
const schedulePickup = async (req, res) => {
  const { scheduledDate, scheduledTimeSlot, pickupAddress, notes } = req.body;

  if (!scheduledDate || !scheduledTimeSlot || !pickupAddress) {
    return res.status(400).json({ success: false, message: 'scheduledDate, scheduledTimeSlot, and pickupAddress are required.' });
  }

  const request = await Request.findById(req.params.id).populate('selectedOfferId');
  if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });

  if (request.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Only the request owner can schedule pickup.' });
  }

  if (request.status !== REQUEST_STATUS.OFFER_ACCEPTED) {
    return res.status(409).json({ success: false, message: 'Please accept an offer before scheduling pickup.' });
  }

  const offer = request.selectedOfferId;
  const schedule = await PickupSchedule.create({
    requestId: request._id,
    offerId: offer._id,
    userId: req.user._id,
    collectorId: offer.collectorId,
    scheduledDate: new Date(scheduledDate),
    scheduledTimeSlot,
    pickupAddress,
    notes,
  });

  // Set status to COMPLETED after scheduling pickup
  request.status = REQUEST_STATUS.COMPLETED;
  await request.save();

  res.status(201).json({ success: true, schedule });
};

module.exports = {
  upload,
  analyzeDevice,
  createRequest,
  getUserRequests,
  getRequestById,
  submitOffer,
  submitOfferNew,
  acceptOffer,
  schedulePickup,
};
