/**
 * routes.js
 * All API routes for ScrapSense AI.
 */

const express = require('express');
const router = express.Router();

const { protect } = require('./middlewares/authMiddleware');
const { requireRole } = require('./middlewares/roleMiddleware');
const { USER_ROLES } = require('./config');

const Device = require('./models/Device');
const authCtrl = require('./controllers/authController');
const collectorCtrl = require('./controllers/collectorController');
const {
  upload,
  analyzeDevice,
  createRequest,
  getUserRequests,
  getRequestById,
  submitOffer,
  acceptOffer,
  schedulePickup,
} = require('./controllers/requestController');

// ─── Auth ─────────────────────────────────────────────────────────────────────
router.post('/auth/register', protect, authCtrl.register);
router.get('/auth/me', protect, authCtrl.getMe);
router.patch('/auth/me', protect, authCtrl.updateMe);

// ─── JWT Auth Routes ──────────────────────────────────────────────────────────
router.post('/auth/jwt/register', authCtrl.registerJWT);
router.post('/auth/jwt/login', authCtrl.login);

// ─── Collector ────────────────────────────────────────────────────────────────
router.post(
  '/collectors/profile',
  protect,
  requireRole(USER_ROLES.COLLECTOR),
  collectorCtrl.upsertProfile
);
router.get(
  '/collectors/profile',
  protect,
  requireRole(USER_ROLES.COLLECTOR),
  collectorCtrl.getProfile
);
router.get(
  '/collectors/requests',
  protect,
  requireRole(USER_ROLES.COLLECTOR),
  collectorCtrl.getMatchedRequests
);

// ─── Requests ─────────────────────────────────────────────────────────────────
// Quick analysis (no persistence) — used for preview before form submit
router.post(
  '/requests/analyze',
  protect,
  requireRole(USER_ROLES.USER),
  upload.single('image'),
  analyzeDevice
);

// Full request creation
router.post(
  '/requests',
  protect,
  requireRole(USER_ROLES.USER),
  upload.single('image'),
  createRequest
);

router.get('/requests', protect, requireRole(USER_ROLES.USER), getUserRequests);
router.get('/requests/:id', protect, getRequestById);

// ─── Offers ───────────────────────────────────────────────────────────────────
router.post(
  '/requests/:id/offers',
  protect,
  requireRole(USER_ROLES.COLLECTOR),
  submitOffer
);
router.post(
  '/requests/:id/accept-offer',
  protect,
  requireRole(USER_ROLES.USER),
  acceptOffer
);

// ─── Pickup scheduling ────────────────────────────────────────────────────────
router.post(
  '/requests/:id/schedule-pickup',
  protect,
  requireRole(USER_ROLES.USER),
  schedulePickup
);

// ─── Device Catalog ───────────────────────────────────────────────────────────
// Get all brands
router.get('/devices/brands', async (req, res) => {
  const brands = await Device.distinct('brand');
  res.json({ success: true, brands });
});

// Get models by brand
router.get('/devices/models/:brand', async (req, res) => {
  const { brand } = req.params;
  const models = await Device.find({ brand }).select('model');
  res.json({
    success: true,
    models: models.map(m => m.model),
  });
});

module.exports = router;
