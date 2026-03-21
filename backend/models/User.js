const mongoose = require('mongoose');
const { USER_ROLES } = require('../config');

const userSchema = new mongoose.Schema(
  {
    supabaseUid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: { type: String, required: true, lowercase: true, trim: true },
    fullName: { type: String, trim: true },
    phone: { type: String, trim: true },
    role: {
      type: String,
      enum: Object.values(USER_ROLES),
      default: USER_ROLES.USER,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
