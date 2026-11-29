const router = require('express').Router();
const c = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

// Customer
router.post('/', authorize('customer'), c.createOrder);
router.get('/my', authorize('customer'), c.getMyOrders);
router.put('/:id/cancel', authorize('customer'), c.cancelOrder);

// Driver
router.get('/available', authorize('driver'), c.getAvailableOrders);
router.get('/driver', authorize('driver'), c.getDriverOrders);
router.put('/:id/accept', authorize('driver'), c.acceptOrder);
router.put('/:id/status', authorize('driver'), c.updateStatus);

// Admin
router.get('/', authorize('admin'), c.getAllOrders);

module.exports = router;
