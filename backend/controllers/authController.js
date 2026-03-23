/**
 * authController.js
 * Supabase handles sign-up/login entirely on the client.
 * This controller handles post-auth profile sync with MongoDB.
 */

const User = require('../models/User');
const Collector = require('../models/Collector');
const { USER_ROLES } = require('../config');
const jwt = require('jsonwebtoken');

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

// POST /api/auth/register
// JWT-based registration for email/password authentication
const registerJWT = async (req, res) => {
  const { fullName, email, password, role } = req.body;

  if (!fullName || !email || !password) {
    return res.status(400).json({ success: false, message: 'Full name, email, and password are required.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
  }

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User already exists with this email.' });
    }

    // Create new user
    const allowedRole = Object.values(USER_ROLES).includes(role) ? role : USER_ROLES.USER;
    const user = await User.create({
      email,
      fullName,
      password,
      role: allowedRole,
      supabaseUid: undefined
    });

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET || "dev_secret_key",
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user
    });
  } catch (error) {
    console.error("REGISTER ERROR:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/auth/login
// JWT-based login for email/password authentication
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  try {
    // Find user by email
    const user = await User.findOne({ email });
    
    if (!user || !user.password) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // Compare password
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET || "dev_secret_key",
      { expiresIn: '7d' }
    );

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    res.status(500).json({ success: false, message: error.message });
  }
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

module.exports = { register, getMe, updateMe, login, registerJWT };
