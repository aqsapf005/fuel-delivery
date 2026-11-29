const router = require('express').Router();
const { getUsers, deleteUser, getStats } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));
router.get('/stats', getStats);
router.get('/', getUsers);
router.delete('/:id', deleteUser);

module.exports = router;
