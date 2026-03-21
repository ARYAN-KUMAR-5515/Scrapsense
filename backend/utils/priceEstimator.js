/**
 * priceEstimator.js
 * Linear degradation pricing model:
 *   EstimatedPrice = BasePrice × (1 − DamageScore / 100)
 * Range: ±PRICE_VARIANCE_PERCENT around the estimated price.
 */

const { BASE_PRICES, PRICE_VARIANCE_PERCENT } = require('../config');

/**
 * Look up base price for a device.
 * @param {string} brand
 * @param {string} model
 * @returns {number}
 */
const getBasePrice = (brand, model) => {
  const key = `${brand} ${model}`.toLowerCase().trim();
  return BASE_PRICES[key] ?? BASE_PRICES.default;
};

/**
 * Calculate price range for a device.
 * @param {string} brand
 * @param {string} model
 * @param {number} damageScore - 0–100
 * @returns {{ basePrice: number, estimatedPrice: number, lower: number, upper: number }}
 */
const estimatePrice = (brand, model, damageScore) => {
  const basePrice = getBasePrice(brand, model);
  const degradationFactor = 1 - damageScore / 100;
  const estimatedPrice = Math.round(basePrice * degradationFactor);
  const variance = Math.round(estimatedPrice * PRICE_VARIANCE_PERCENT);

  return {
    basePrice,
    estimatedPrice,
    lower: Math.max(0, estimatedPrice - variance),
    upper: estimatedPrice + variance,
  };
};

module.exports = { estimatePrice, getBasePrice };
