const User = require('../models/User');
const Order = require('../models/Order');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

// GET /api/users (admin) optional ?role=driver
exports.getUsers = asyncHandler(async (req, res) => {
  const filter = req.query.role ? { role: req.query.role } : {};
  const users = await User.find(filter).sort('-createdAt');
  res.json({ success: true, count: users.length, users });
});

// DELETE /api/users/:id (admin)
exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);
  if (user.role === 'admin') throw new AppError('Admin accounts cannot be deleted', 400);

  const active = await Order.exists({
    $or: [{ customer: user._id }, { driver: user._id }],
    status: { $in: ['pending', 'accepted', 'on_the_way'] },
  });
  if (active) throw new AppError('User has active orders and cannot be deleted', 400);

  await user.deleteOne();
  res.json({ success: true, message: 'User deleted' });
});

// GET /api/users/stats (admin)
exports.getStats = asyncHandler(async (req, res) => {
  const [customers, drivers, orders, delivered] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'driver' }),
    Order.countDocuments(),
    Order.find({ status: 'delivered' }),
  ]);
  const revenue = delivered.reduce((sum, o) => sum + o.totalPrice, 0);
  res.json({ success: true, stats: { customers, drivers, orders, delivered: delivered.length, revenue } });
});
