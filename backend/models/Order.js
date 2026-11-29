const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    fuelType: { type: mongoose.Schema.Types.ObjectId, ref: 'FuelType', required: true },
    litres: { type: Number, required: true },
    address: { type: String, required: [true, 'Delivery address is required'], trim: true },
    // Price snapshot: saved at order time so later price changes don't alter old orders
    pricePerLitre: { type: Number, required: true },
    deliveryCharge: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'on_the_way', 'delivered', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
