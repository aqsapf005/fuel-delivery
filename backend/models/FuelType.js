const mongoose = require('mongoose');

const fuelTypeSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Fuel name is required'], unique: true, trim: true },
    pricePerLitre: { type: Number, required: [true, 'Price is required'], min: [1, 'Price must be positive'] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FuelType', fuelTypeSchema);
