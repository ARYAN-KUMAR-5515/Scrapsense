module.exports = {
  REQUEST_STATUS: {
    PENDING_ANALYSIS: 'PENDING_ANALYSIS',
    PENDING_OFFERS: 'PENDING_OFFERS',
    OFFERS_RECEIVED: 'OFFERS_RECEIVED',
    OFFER_ACCEPTED: 'OFFER_ACCEPTED',
    PICKUP_SCHEDULED: 'PICKUP_SCHEDULED',
    COMPLETED: 'COMPLETED',
    CANCELLED: 'CANCELLED',
  },

  OFFER_STATUS: {
    PENDING: 'PENDING',
    ACCEPTED: 'ACCEPTED',
    REJECTED: 'REJECTED',
  },

  USER_ROLES: {
    USER: 'USER',
    COLLECTOR: 'COLLECTOR',
    ADMIN: 'ADMIN',
  },

  // Base prices (USD) for collector matching estimation
  BASE_PRICES: {
    // Apple
    'apple iphone 15 pro max': 1199,
    'apple iphone 15 pro': 999,
    'apple iphone 15': 799,
    'apple iphone 14': 699,
    'apple iphone 13': 599,
    'apple iphone 12': 499,
    // Samsung
    'samsung galaxy s24 ultra': 1299,
    'samsung galaxy s24': 799,
    'samsung galaxy s23': 699,
    'samsung galaxy a54': 449,
    // OnePlus
    'oneplus 12': 799,
    'oneplus 11': 649,
    // Xiaomi
    'xiaomi 14': 699,
    'xiaomi redmi note 13': 299,
    // Default fallback
    default: 300,
  },

  PRICE_VARIANCE_PERCENT: 0.2, // ±20%

  DAMAGE_SCORE_LABELS: {
    low: { min: 0, max: 20, label: 'Minimal Damage' },
    mild: { min: 21, max: 40, label: 'Mild Damage' },
    moderate: { min: 41, max: 60, label: 'Moderate Damage' },
    severe: { min: 61, max: 80, label: 'Severe Damage' },
    critical: { min: 81, max: 100, label: 'Critical Damage' },
  },
};
