/**
 * collectorController.js
 * CRUD for collector profiles and preference management.
 */

const Collector = require('../models/Collector');
const { USER_ROLES } = require('../config');

// POST /api/collectors/profile  — create or update collector profile
const upsertProfile = async (req, res) => {
  const { businessName, city, address, phone, minDamageScore, maxDamageScore } = req.body;

  if (minDamageScore == null || maxDamageScore == null || minDamageScore > maxDamageScore) {
    return res.status(400).json({
      success: false,
      message: 'minDamageScore and maxDamageScore are required and min must be ≤ max.',
    });
  }

  const collector = await Collector.findOneAndUpdate(
    { userId: req.user._id },
    { businessName, city: city?.toLowerCase().trim(), address, phone, minDamageScore, maxDamageScore },
    { upsert: true, new: true, runValidators: true }
  );

  res.status(200).json({ success: true, collector });
};

// GET /api/collectors/profile
const getProfile = async (req, res) => {
  const collector = await Collector.findOne({ userId: req.user._id }).populate('userId', 'email fullName');
  if (!collector) return res.status(404).json({ success: false, message: 'Collector profile not found.' });

  const obj = collector.toObject({ virtuals: true });
  res.json({ success: true, collector: obj });
};

// GET /api/collectors/requests  — matched requests visible to this collector
const getMatchedRequests = async (req, res) => {
  const collector = await Collector.findOne({ userId: req.user._id });
  if (!collector) return res.status(404).json({ success: false, message: 'Collector profile not found.' });

  const Request = require('../models/Request');
  const { REQUEST_STATUS } = require('../config');

  const requests = await Request.find({
    matchedCollectorIds: collector._id,
    status: { $in: [REQUEST_STATUS.PENDING_OFFERS, REQUEST_STATUS.OFFERS_RECEIVED] },
  })
    .populate('userId', 'fullName email phone')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, requests });
};

module.exports = { upsertProfile, getProfile, getMatchedRequests };
