const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
  brand: { type: String, required: true },
  model: { type: String, required: true },
  basePrice: { type: Number, required: true },
  launchYear: { type: Number, required: true },
});

deviceSchema.index({ brand: 1, model: 1 }, { unique: true });

module.exports = mongoose.model('Device', deviceSchema);