/**
 * matchingService.js
 * Intelligent collector matching based on:
 *   1. City (exact match, lowercase)
 *   2. Damage score range  (minDamageScore ≤ score ≤ maxDamageScore)
 */

const Collector = require('../models/Collector');

/**
 * Returns eligible Collector documents for a given city + damage score.
 * @param {string} city - Lowercase city string from the request
 * @param {number} damageScore - AI-derived score (0–100)
 * @returns {Promise<Array>} Array of matched Collector documents
 */
const findMatchingCollectors = async (city, damageScore) => {
  if (!city || damageScore == null) {
    throw new Error('city and damageScore are required for matching.');
  }

  const matches = await Collector.find({
    city: city.toLowerCase().trim(),
    minDamageScore: { $lte: damageScore },
    maxDamageScore: { $gte: damageScore },
    isActive: true,
  })
    .populate('userId', 'email fullName phone')
    .lean();

  return matches;
};

module.exports = { findMatchingCollectors };
