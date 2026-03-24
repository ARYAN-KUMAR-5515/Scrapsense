require('dotenv').config();

const mongoose = require('mongoose');
const Device = require('../models/Device');

const MONGO_URI = process.env.MONGODB_URI;

const devices = [
  { brand: "oppo", model: "f23", basePrice: 20000, launchYear: 2023 },
  { brand: "oppo", model: "f21", basePrice: 18000, launchYear: 2022 },
  { brand: "oppo", model: "reno8", basePrice: 30000, launchYear: 2023 },
  { brand: "oppo", model: "reno7", basePrice: 28000, launchYear: 2022 },

  { brand: "samsung", model: "m34", basePrice: 18000, launchYear: 2023 },
  { brand: "samsung", model: "a54", basePrice: 35000, launchYear: 2023 },
  { brand: "samsung", model: "f23", basePrice: 17000, launchYear: 2022 },

  { brand: "xiaomi", model: "redmi note 12", basePrice: 15000, launchYear: 2023 },
  { brand: "xiaomi", model: "redmi note 11", basePrice: 14000, launchYear: 2022 },

  { brand: "realme", model: "narzo 60", basePrice: 17000, launchYear: 2023 },
  { brand: "realme", model: "narzo 50", basePrice: 15000, launchYear: 2022 },

  { brand: "apple", model: "iphone 13", basePrice: 65000, launchYear: 2021 },
  { brand: "apple", model: "iphone 12", basePrice: 55000, launchYear: 2020 },
];

async function seed() {
  await mongoose.connect(MONGO_URI);

  await Device.deleteMany(); // optional reset

  await Device.insertMany(devices);

  console.log("✅ Devices seeded");
  process.exit();
}

seed();