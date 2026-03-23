const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { USER_ROLES } = require('../config');

const userSchema = new mongoose.Schema(
  {
  supabaseUid: {
    type: String,
    sparse: true,
  },
    email: { 
      type: String, 
      required: true, 
      lowercase: true, 
      trim: true,
      unique: true 
    },
    password: { 
      type: String, 
      required: function() { return !this.supabaseUid; } 
    },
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

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
