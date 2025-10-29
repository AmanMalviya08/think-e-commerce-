const express = require('express');
const router = express.Router();
const reportCtrl = require('../controllers/reportController');
const { protect } = require('../middleware/auth');
const { permit } = require('../middleware/roles');

router.get('/report/sales', protect, permit('admin'), reportCtrl.generateSalesReport);
router.get('/report/revenue-by-product', protect, permit('admin'), reportCtrl.getRevenueByProduct);

module.exports = router;
