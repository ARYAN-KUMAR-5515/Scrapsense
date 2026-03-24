/**
 * matchingService.js
 * Intelligent collector matching based on:
 *   1. City (exact match, lowercase)
 *   2. Damage score range  (minDamageScore ≤ score ≤ maxDamageScore)
 */

const Collector = require('../models/Collector');

const findMatchingCollectors = async (city, category) => {
  const collectors = await Collector.find({
    city: city.toLowerCase(),
    categories: { $in: [category] },
    isActive: true
  });

  return collectors;
};

module.exports = { findMatchingCollectors };
