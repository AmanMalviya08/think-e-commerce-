const express = require('express');
const router = express.Router();
const productCtrl = require('../controllers/productController');
const { protect } = require('../middleware/auth');
const { permit } = require('../middleware/roles');

router.get('/', productCtrl.listProducts);
router.get('/:id', productCtrl.getProduct);

router.post('/', protect, permit('admin'), productCtrl.createProduct);
router.put('/:id', protect, permit('admin'), productCtrl.updateProduct);
router.delete('/:id', protect, permit('admin'), productCtrl.deleteProduct);

router.patch('/:id/stock', protect, permit('admin'), productCtrl.updateStock);

module.exports = router;
