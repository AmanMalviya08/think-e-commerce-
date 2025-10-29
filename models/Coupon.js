const mongoose = require('mongoose');

const CouponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true },
  type: { type: String, enum: ['percentage','fixed'], required: true },
  value: { type: Number, required: true },
  minOrderValue: { type: Number, default: 0 },
  usageLimit: { type: Number, default: 0 }, // 0 => unlimited
  usedCount: { type: Number, default: 0 },
  validFrom: { type: Date },
  validTo: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Coupon', CouponSchema);
