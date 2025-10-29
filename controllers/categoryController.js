const Category = require('../models/Category');
const asyncHandler = require('express-async-handler');

exports.createCategory = asyncHandler(async (req, res) => {
  const cat = await Category.create(req.body);
  res.status(201).json(cat);
});

exports.getCategories = asyncHandler(async (req, res) => {
  const cats = await Category.find();
  res.json(cats);
});

exports.updateCategory = asyncHandler(async (req, res) => {
  const cat = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(cat);
});

exports.deleteCategory = asyncHandler(async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});
