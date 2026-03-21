/**
 * roleMiddleware.js
 * Role-Based Access Control (RBAC) middleware.
 * Must be used AFTER protect middleware.
 */

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Not authenticated.' });
  }
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: `Access denied. Required role(s): ${roles.join(', ')}. Your role: ${req.user.role}.`,
    });
  }
  next();
};

module.exports = { requireRole };
