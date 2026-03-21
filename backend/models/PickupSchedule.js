const mongoose = require('mongoose');

const pickupScheduleSchema = new mongoose.Schema(
  {
    requestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Request',
      required: true,
      unique: true,
    },
    offerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Offer',
      required: true,
    },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    collectorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Collector', required: true },
    scheduledDate: { type: Date, required: true },
    scheduledTimeSlot: {
      type: String,
      enum: ['09:00-12:00', '12:00-15:00', '15:00-18:00', '18:00-21:00'],
      required: true,
    },
    pickupAddress: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['SCHEDULED', 'COMPLETED', 'CANCELLED'],
      default: 'SCHEDULED',
    },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PickupSchedule', pickupScheduleSchema);
