const Order = require('../models/Order');
const FuelType = require('../models/FuelType');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const populateOrder = (q) =>
  q.populate('fuelType', 'name').populate('customer', 'name phone').populate('driver', 'name phone');

// POST /api/orders (customer)
exports.createOrder = asyncHandler(async (req, res) => {
  const { fuelType, litres, address } = req.body;
  const MIN = Number(process.env.MIN_LITRES) || 5;
  const MAX = Number(process.env.MAX_LITRES) || 100;
  const DELIVERY = Number(process.env.DELIVERY_CHARGE) || 200;

  const litresNum = Number(litres);
  if (!litresNum || litresNum < MIN || litresNum > MAX) {
    throw new AppError(`Litres must be between ${MIN} and ${MAX}`, 400);
  }

  const fuel = await FuelType.findById(fuelType);
  if (!fuel || !fuel.isActive) throw new AppError('Selected fuel is not available', 400);

  // Business rule: total = (rate x litres) + delivery charge
  const totalPrice = fuel.pricePerLitre * litresNum + DELIVERY;

  const order = await Order.create({
    customer: req.user._id,
    fuelType: fuel._id,
    litres: litresNum,
    address,
    pricePerLitre: fuel.pricePerLitre,
    deliveryCharge: DELIVERY,
    totalPrice,
  });
  res.status(201).json({ success: true, order: await populateOrder(Order.findById(order._id)) });
});

// GET /api/orders/my (customer)
exports.getMyOrders = asyncHandler(async (req, res) => {
  const orders = await populateOrder(Order.find({ customer: req.user._id }).sort('-createdAt'));
  res.json({ success: true, count: orders.length, orders });
});

// PUT /api/orders/:id/cancel (customer)
exports.cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, customer: req.user._id });
  if (!order) throw new AppError('Order not found', 404);

  // Business rule: only pending/accepted orders can be cancelled
  if (!['pending', 'accepted'].includes(order.status)) {
    throw new AppError(`Cannot cancel an order that is ${order.status}`, 400);
  }
  // If a driver already accepted, free the driver again
  if (order.driver) await User.findByIdAndUpdate(order.driver, { isAvailable: true });

  order.status = 'cancelled';
  await order.save();
  res.json({ success: true, order: await populateOrder(Order.findById(order._id)) });
});

// GET /api/orders/available (driver) - pending orders nobody has accepted
exports.getAvailableOrders = asyncHandler(async (req, res) => {
  const orders = await populateOrder(Order.find({ status: 'pending' }).sort('createdAt'));
  res.json({ success: true, count: orders.length, orders });
});

// GET /api/orders/driver (driver) - orders this driver has taken
exports.getDriverOrders = asyncHandler(async (req, res) => {
  const orders = await populateOrder(Order.find({ driver: req.user._id }).sort('-updatedAt'));
  res.json({ success: true, count: orders.length, orders });
});

// PUT /api/orders/:id/accept (driver)
exports.acceptOrder = asyncHandler(async (req, res) => {
  // Business rule: a driver can only handle one order at a time
  if (!req.user.isAvailable) throw new AppError('Finish your current delivery before accepting a new one', 400);

  // Atomic update so two drivers cannot accept the same order
  const order = await Order.findOneAndUpdate(
    { _id: req.params.id, status: 'pending' },
    { status: 'accepted', driver: req.user._id },
    { new: true }
  );
  if (!order) throw new AppError('Order is no longer available', 400);

  await User.findByIdAndUpdate(req.user._id, { isAvailable: false });
  res.json({ success: true, order: await populateOrder(Order.findById(order._id)) });
});

// PUT /api/orders/:id/status (driver) body: { status: 'on_the_way' | 'delivered' }
exports.updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const order = await Order.findOne({ _id: req.params.id, driver: req.user._id });
  if (!order) throw new AppError('Order not found or not assigned to you', 404);

  // Allowed flow: accepted -> on_the_way -> delivered
  const flow = { accepted: 'on_the_way', on_the_way: 'delivered' };
  if (flow[order.status] !== status) {
    throw new AppError(`Invalid status change: ${order.status} -> ${status}`, 400);
  }

  order.status = status;
  await order.save();
  if (status === 'delivered') await User.findByIdAndUpdate(req.user._id, { isAvailable: true });

  res.json({ success: true, order: await populateOrder(Order.findById(order._id)) });
});

// GET /api/orders (admin) optional ?status=pending
exports.getAllOrders = asyncHandler(async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  const orders = await populateOrder(Order.find(filter).sort('-createdAt'));
  res.json({ success: true, count: orders.length, orders });
});
