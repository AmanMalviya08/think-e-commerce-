const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const { getIO } = require('../config/socket');

// Create order: uses transaction to decrement stock atomically
exports.createOrder = asyncHandler(async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { items, couponCode } = req.body; // items: [{ product: id, quantity }]
    let total = 0;
    const orderItems = [];

    // fetch products and check stock
    for (const it of items) {
      const p = await Product.findById(it.product).session(session);
      if (!p) throw new Error(`Product ${it.product} not found`);
      if (p.stock < it.quantity) throw new Error(`Insufficient stock for ${p.name}`);
      const price = p.price;
      total += price * it.quantity;
      orderItems.push({ product: p._id, quantity: it.quantity, price });
      // decrement stock
      p.stock -= it.quantity;
      await p.save({ session });
      // emit stock update to sockets
      try {
        const io = getIO();
        io.to(`product_${p._id}`).emit('stockUpdate', { productId: p._id, stock: p.stock });
        io.emit('dashboardStockChange', { productId: p._id, stock: p.stock });
      } catch (e) {}
    }

    // Handle coupon
    let coupon = null;
    if (couponCode) {
      coupon = await Coupon.findOne({ code: couponCode.toUpperCase() }).session(session);
      if (!coupon) throw new Error('Invalid coupon');
      const now = new Date();
      if ((coupon.validFrom && coupon.validFrom > now) || (coupon.validTo && coupon.validTo < now)) {
        throw new Error('Coupon not valid at this time');
      }
      if (coupon.minOrderValue && total < coupon.minOrderValue) {
        throw new Error('Order does not meet coupon min value');
      }
      // calculate discount
      let discount = 0;
      if (coupon.type === 'percentage') discount = total * (coupon.value / 100);
      else discount = coupon.value;
      total -= discount;
      coupon.usedCount += 1;
      await coupon.save({ session });
    }

    const order = await Order.create([{
      user: req.user ? req.user._id : null,
      items: orderItems,
      total,
      coupon: coupon ? coupon._id : null,
      status: 'paid'
    }], { session });

    await session.commitTransaction();
    session.endSession();
    res.status(201).json(order[0]);
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ message: err.message });
  }
});

exports.getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find().populate('user').populate('items.product');
  res.json(orders);
});
