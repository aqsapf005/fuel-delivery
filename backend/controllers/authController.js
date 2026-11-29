const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const sendToken = (user, status, res) => {
  res.status(status).json({
    success: true,
    token: signToken(user._id),
    user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, isAvailable: user.isAvailable },
  });
};

// POST /api/auth/register  (public) - only customer or driver can self-register
exports.register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, role } = req.body;
  if (role && !['customer', 'driver'].includes(role)) {
    throw new AppError('You can only register as customer or driver', 400);
  }
  const user = await User.create({ name, email, phone, password, role: role || 'customer' });
  sendToken(user, 201, res);
});

// POST /api/auth/login (public)
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError('Email and password are required', 400);

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }
  sendToken(user, 200, res);
});

// GET /api/auth/me (private)
exports.getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});
