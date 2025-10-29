const cron = require('node-cron');
const reportService = require('../services/reportService');
const fs = require('fs');
const path = require('path');

// Daily at 23:59 generate daily sales PDF
const scheduleJobs = () => {
  cron.schedule('59 23 * * *', async () => {
    try {
      const buffer = await reportService.generateSalesPDF('daily');
      const dir = path.join(__dirname, '..', '..', 'reports');
      if (!fs.existsSync(dir)) fs.mkdirSync(dir);
      fs.writeFileSync(path.join(dir, `sales_daily_${Date.now()}.pdf`), buffer);
      console.log('Daily sales report saved');
    } catch (e) {
      console.error('Error generating daily report', e);
    }
  });

  // Stock audit: check products with stock < threshold every day at midnight
  cron.schedule('0 0 * * *', async () => {
    const Product = require('../models/Product');
    const low = await Product.find({ stock: { $lt: 10 } });
    if (low.length) {
      console.log('Low stock audit found', low.length, 'products');
      // you can extend: send email/notify admin
    }
  });
};

module.exports = { scheduleJobs };
