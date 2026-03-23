const mongoose = require('mongoose');

const collectorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    businessName: { type: String, required: true, trim: true },
    city: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    address: { type: String, trim: true },
    phone: { type: String, trim: true },
    categories: {
      type: [String],
      enum: ["WORKING", "REPAIRABLE", "DEAD", "PARTS"],
      default: []
    },
    isActive: { type: Boolean, default: true },
    totalOffersSubmitted: { type: Number, default: 0 },
    totalOffersAccepted: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Compound index to accelerate matching queries
collectorSchema.index({ city: 1, categories: 1 });

collectorSchema.virtual('acceptanceRate').get(function () {
  if (!this.totalOffersSubmitted) return 0;
  return ((this.totalOffersAccepted / this.totalOffersSubmitted) * 100).toFixed(1);
});

// Static helper for lean objects (no virtuals)
collectorSchema.statics.computeAcceptanceRate = (doc) => {
  if (!doc?.totalOffersSubmitted) return '0.0';
  return ((doc.totalOffersAccepted / doc.totalOffersSubmitted) * 100).toFixed(1);
};

module.exports = mongoose.model('Collector', collectorSchema);
