const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/categoryController');
const { protect } = require('../middleware/auth');
const { permit } = require('../middleware/roles');

router.get('/', ctrl.getCategories);
router.post('/', protect, permit('admin'), ctrl.createCategory);
router.put('/:id', protect, permit('admin'), ctrl.updateCategory);
router.delete('/:id', protect, permit('admin'), ctrl.deleteCategory);

module.exports = router;
