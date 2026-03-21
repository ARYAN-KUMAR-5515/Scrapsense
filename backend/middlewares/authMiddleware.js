/**
 * authMiddleware.js
 * Verifies the Supabase JWT sent in Authorization: Bearer <token>
 * and attaches the decoded user to req.user.
 */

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

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }

  // Attach Supabase user info
  req.supabaseUser = data.user;

  // Load role from MongoDB
  let dbUser = await User.findOne({ supabaseUid: data.user.id });
  if (!dbUser) {
    dbUser = await User.create({
      supabaseUid: data.user.id,
      email: data.user.email,
      role: 'USER'
    });
  }

  req.user = dbUser;
  next();
};

module.exports = { protect };
