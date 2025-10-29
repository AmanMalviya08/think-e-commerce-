const Product = require('../models/Product');
const asyncHandler = require('express-async-handler');
const { getIO } = require('../config/socket');

exports.createProduct = asyncHandler(async (req, res) => {
  const p = await Product.create(req.body);
  res.status(201).json(p);
});

// Example: fetch products with category using $lookup (aggregation)
exports.listProducts = asyncHandler(async (req, res) => {
  const pipeline = [
    { $match: { active: true } },
    {
      $lookup: {
        from: 'categories',
        localField: 'category',
        foreignField: '_id',
        as: 'categoryObj'
      }
    },
    { $unwind: { path: '$categoryObj', preserveNullAndEmptyArrays: true } },
    { $project: { 'categoryObj.__v': 0 } }
  ];
  const products = await Product.aggregate(pipeline);
  res.json(products);
});

exports.getProduct = asyncHandler(async (req, res) => {
  const p = await Product.findById(req.params.id).populate('category');
  if (!p) return res.status(404).json({ message: 'Not found' });
  res.json(p);
});

exports.updateProduct = asyncHandler(async (req, res) => {
  const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(p);
});

exports.deleteProduct = asyncHandler(async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

// Admin may change stock manually — emit socket updates
exports.updateStock = asyncHandler(async (req, res) => {
  const { stock } = req.body;
  const p = await Product.findByIdAndUpdate(req.params.id, { stock }, { new: true });
  // Emit to subscribers
  try {
    const io = getIO();
    io.to(`product_${p._id}`).emit('stockUpdate', { productId: p._id, stock: p.stock });
    io.emit('dashboardStockChange', { productId: p._id, stock: p.stock });
  } catch (e) { console.warn('Socket not initialized yet'); }
  res.json(p);
});
