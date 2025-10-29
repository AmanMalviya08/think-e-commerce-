const asyncHandler = require('express-async-handler');
const reportService = require('../services/reportService');

exports.generateSalesReport = asyncHandler(async (req, res) => {
  const { period } = req.query; // daily | weekly | monthly
  const buffer = await reportService.generateSalesPDF(period || 'daily');
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=sales_${period || 'daily'}.pdf`);
  res.send(buffer);
});

exports.getRevenueByProduct = asyncHandler(async (req, res) => {
  const data = await reportService.revenueByProduct();
  res.json(data);
});
