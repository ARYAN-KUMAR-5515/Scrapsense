/**
 * authMiddleware.js
 * Verifies both Supabase JWT and custom JWT tokens
 * and attaches the decoded user to req.user.
 */

const jwt = require('jsonwebtoken');
const { createClient } = require('@supabase/supabase-js');
const User = require('../models/User');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token provided.' });
  }

  const token = authHeader.split(' ')[1];

  // Try Supabase first
  const { data, error } = await supabase.auth.getUser(token);

  if (data?.user) {
    req.supabaseUser = data.user;

    const dbUser = await User.findOne({ supabaseUid: data.user.id });
    if (!dbUser) return res.status(401).json({ success: false, message: 'User not found' });

    req.user = dbUser;
    return next();
  }

  // Fallback to JWT
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) return res.status(401).json({ success: false, message: 'User not found' });

    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

module.exports = { protect };
