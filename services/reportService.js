const PDFDocument = require('pdfkit');
const Order = require('../models/Order');
const mongoose = require('mongoose');

// Helper: pipeline for period
const periodMatch = (period) => {
  const now = new Date();
  let start = new Date();
  if (period === 'daily') {
    start.setHours(0,0,0,0);
  } else if (period === 'weekly') {
    const first = new Date(now.setDate(now.getDate() - now.getDay()));
    start = new Date(first.setHours(0,0,0,0));
  } else { // monthly
    start = new Date(now.getFullYear(), now.getMonth(), 1);
  }
  return { createdAt: { $gte: start } };
};

exports.generateSalesPDF = async (period='daily') => {
  const match = periodMatch(period);
  const pipeline = [
    { $match: match },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.product',
        quantitySold: { $sum: '$items.quantity' },
        revenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
      }
    },
    {
      $lookup: {
        from: 'products',
        localField: '_id',
        foreignField: '_id',
        as: 'product'
      }
    },
    { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
    { $project: { productName: '$product.name', sku: '$product.sku', quantitySold: 1, revenue: 1 } }
  ];
  const rows = await Order.aggregate(pipeline);

  // Create PDF buffer
  const doc = new PDFDocument();
  const buffers = [];
  doc.on('data', buffers.push.bind(buffers));
  const now = new Date();
  doc.fontSize(18).text(`Sales Report - ${period}`, { align: 'center' });
  doc.moveDown();
  doc.fontSize(12).text(`Generated: ${now.toLocaleString()}`);
  doc.moveDown();

  // table-like output
  rows.forEach(r => {
    doc.fontSize(12).text(`${r.productName || 'Unknown'} | SKU: ${r.sku || 'N/A'} | Qty: ${r.quantitySold} | Revenue: ₹${r.revenue.toFixed(2)}`);
  });

  doc.end();

  return new Promise((resolve, reject) => {
    doc.on('end', () => {
      const pdfBuffer = Buffer.concat(buffers);
      resolve(pdfBuffer);
    });
    doc.on('error', reject);
  });
};

exports.revenueByProduct = async () => {
  const pipeline = [
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.product',
        revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        quantity: { $sum: '$items.quantity' }
      }
    },
    {
      $lookup: {
        from: 'products',
        localField: '_id',
        foreignField: '_id',
        as: 'product'
      }
    },
    { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
    { $project: { productName: '$product.name', sku: '$product.sku', revenue: 1, quantity: 1 } },
    { $sort: { revenue: -1 } }
  ];
  return Order.aggregate(pipeline);
};
