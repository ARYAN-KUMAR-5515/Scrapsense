const mongoose = require('mongoose');
const { OFFER_STATUS } = require('../config');

const offerSchema = new mongoose.Schema(
  {
    requestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Request',
      required: true,
      index: true,
    },
    collectorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Collector',
      required: true,
    },
    offeredPrice: { type: Number, required: true, min: 0 },
    notes: { type: String, trim: true, maxlength: 500 },
    status: {
      type: String,
      enum: Object.values(OFFER_STATUS),
      default: OFFER_STATUS.PENDING,
    },
  },
  { timestamps: true }
);

// A collector can only submit one offer per request
offerSchema.index({ requestId: 1, collectorId: 1 }, { unique: true });

module.exports = mongoose.model('Offer', offerSchema);
