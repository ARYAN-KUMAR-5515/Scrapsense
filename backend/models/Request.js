const mongoose = require('mongoose');
const { REQUEST_STATUS } = require('../config');

const requestSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    // Device details
    brand: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    city: { type: String, required: true, lowercase: true, trim: true, index: true },
    imei: { type: String, required: true, trim: true },
    
    // Device condition and category
    workingCondition: {
      type: String,
      enum: ["Fully working", "Partially working", "Not working"],
    },
    category: {
      type: String,
      enum: ["REPAIRABLE", "PARTS", "RECYCLABLE", "E_WASTE"],
      required: true
    },

    // AI output
    imageRef: { type: String }, // URL/path to uploaded image
    damageScore: { type: Number, min: 0, max: 100, default: null },
    aiConfidence: { type: Number, min: 0, max: 1, default: null },

    // Price estimation
    basePrice: { type: Number, default: null },
    estimatedPrice: { type: Number, default: null },
    estimatedPriceLower: { type: Number, default: null },
    estimatedPriceUpper: { type: Number, default: null },

    // Device info
    launchYear: {
      type: Number
    },

    // Workflow
    status: {
      type: String,
      enum: ["PENDING_OFFERS", "ACCEPTED", "COMPLETED"],
      default: "PENDING_OFFERS",
      index: true,
    },
    matchedCollectorIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Collector' }],
    selectedOfferId: { type: mongoose.Schema.Types.ObjectId, ref: 'Offer', default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Request', requestSchema);
