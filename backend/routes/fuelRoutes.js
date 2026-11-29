const router = require('express').Router();
const { getFuels, createFuel, updateFuel, deleteFuel } = require('../controllers/fuelController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getFuels);
router.post('/', authorize('admin'), createFuel);
router.put('/:id', authorize('admin'), updateFuel);
router.delete('/:id', authorize('admin'), deleteFuel);

module.exports = router;
