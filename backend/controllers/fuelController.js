const FuelType = require('../models/FuelType');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

// GET /api/fuels  (any logged in user) - non-admins only see active fuels
exports.getFuels = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { isActive: true };
  const fuels = await FuelType.find(filter).sort('name');
  res.json({ success: true, count: fuels.length, fuels });
});

// POST /api/fuels (admin)
exports.createFuel = asyncHandler(async (req, res) => {
  const fuel = await FuelType.create(req.body);
  res.status(201).json({ success: true, fuel });
});

// PUT /api/fuels/:id (admin)
exports.updateFuel = asyncHandler(async (req, res) => {
  const fuel = await FuelType.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!fuel) throw new AppError('Fuel type not found', 404);
  res.json({ success: true, fuel });
});

// DELETE /api/fuels/:id (admin)
exports.deleteFuel = asyncHandler(async (req, res) => {
  const fuel = await FuelType.findByIdAndDelete(req.params.id);
  if (!fuel) throw new AppError('Fuel type not found', 404);
  res.json({ success: true, message: 'Fuel type deleted' });
});
