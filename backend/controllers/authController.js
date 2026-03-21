/**
 * authController.js
 * Supabase handles sign-up/login entirely on the client.
 * This controller handles post-auth profile sync with MongoDB.
 */

const User = require('../models/User');
const Collector = require('../models/Collector');
const { USER_ROLES } = require('../config');

// POST /api/auth/register
// Called after Supabase sign-up to create the MongoDB user profile.
const register = async (req, res) => {
  const { fullName, phone, role } = req.body;
  const { id: supabaseUid, email } = req.supabaseUser;

  const existingUser = await User.findOne({ supabaseUid });
  if (existingUser) {
    return res.status(200).json({ success: true, message: 'Profile already exists.', user: existingUser });
  }

  const allowedRole = Object.values(USER_ROLES).includes(role) ? role : USER_ROLES.USER;

  const user = await User.create({ supabaseUid, email, fullName, phone, role: allowedRole });

  res.status(201).json({ success: true, user });
};

// GET /api/auth/me
const getMe = async (req, res) => {
  const user = req.user.toObject();
  let collectorProfile = null;

  if (req.user.role === USER_ROLES.COLLECTOR) {
    collectorProfile = await Collector.findOne({ userId: req.user._id }).lean();
  }

  res.json({ success: true, user, collectorProfile });
};

// PATCH /api/auth/me
const updateMe = async (req, res) => {
  const allowed = ['fullName', 'phone'];
  const updates = {};
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  res.json({ success: true, user });
};

module.exports = { register, getMe, updateMe };
