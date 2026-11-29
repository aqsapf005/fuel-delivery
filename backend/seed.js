// Run once: npm run seed  -> creates the admin account and default fuel prices
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const FuelType = require('./models/FuelType');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const exists = await User.findOne({ email: process.env.ADMIN_EMAIL });
  if (!exists) {
    await User.create({
      name: 'Admin',
      email: process.env.ADMIN_EMAIL,
      phone: '0000000000',
      password: process.env.ADMIN_PASSWORD,
      role: 'admin',
    });
    console.log('Admin created');
  }

  for (const f of [{ name: 'Petrol', pricePerLitre: 270 }, { name: 'Diesel', pricePerLitre: 285 }]) {
    await FuelType.updateOne({ name: f.name }, { $setOnInsert: f }, { upsert: true });
  }
  console.log('Fuel types ready');
  await mongoose.disconnect();
})();
