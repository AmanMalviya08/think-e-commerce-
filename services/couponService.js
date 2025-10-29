const Coupon = require('../models/Coupon');

exports.createCoupon = async (payload) => {
  payload.code = payload.code.toUpperCase();
  return Coupon.create(payload);
};

exports.validateCouponForOrder = async (code, orderTotal) => {
  const coupon = await Coupon.findOne({ code: code.toUpperCase() });
  if (!coupon) throw new Error('Coupon not found');
  const now = new Date();
  if ((coupon.validFrom && coupon.validFrom > now) || (coupon.validTo && coupon.validTo < now)) throw new Error('Coupon expired or not yet active');
  if (coupon.minOrderValue && orderTotal < coupon.minOrderValue) throw new Error('Order too small for coupon');
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new Error('Coupon usage limit reached');
  return coupon;
};
