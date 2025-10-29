const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/orderController');
const { protect } = require('../middleware/auth');
const { permit } = require('../middleware/roles');

// customers create orders
router.post('/', protect, ctrl.createOrder);

// admin can see all orders
router.get('/', protect, permit('admin'), ctrl.getOrders);

module.exports = router;
