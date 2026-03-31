/**
 * collectorController.js
 * CRUD for collector profiles and preference management.
 */

const Collector = require('../models/Collector');
const { USER_ROLES } = require('../config');
const mongoose = require("mongoose");

// POST /api/collectors/profile  — create or update collector profile
const upsertProfile = async (req, res) => {
  const { businessName, city, address, phone, categories } = req.body;

  const collector = await Collector.findOneAndUpdate(
    { userId: req.user._id },
    { businessName, city: city?.toLowerCase().trim(), address, phone, categories: categories && categories.length > 0 ? categories : ["PARTS", "E_WASTE"] },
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
  // Fetch collector
  const collector = await Collector.findOne({ userId: req.user.id });

  if (!collector) {
    return res.json({ success: true, requests: [] });
  }

  // Get categories
  const categories = collector.categories || [];

  if (categories.length === 0) {
    return res.json({ success: true, requests: [] });
  }

  // Fetch matching requests
  const Request = require('../models/Request');

  const requests = await Request.find({
    matchedCollectorIds: collector._id,
    status: "PENDING_OFFERS"
  })
  .populate('userId', 'fullName email')
  .sort({ createdAt: -1 });

  // Return
  res.json({ success: true, requests });
};

module.exports = { upsertProfile, getProfile, getMatchedRequests };
