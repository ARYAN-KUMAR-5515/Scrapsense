require('dotenv').config();

const mongoose = require('mongoose');
const Device = require('../models/Device');

const MONGO_URI = process.env.MONGODB_URI;

const devices = [
  // OPPO
  { brand:'oppo', model:'f21', basePrice:18000, launchYear:2022 },
  { brand:'oppo', model:'f23', basePrice:20000, launchYear:2023 },
  { brand:'oppo', model:'f25', basePrice:24000, launchYear:2024 },
  { brand:'oppo', model:'reno6', basePrice:30000, launchYear:2021 },
  { brand:'oppo', model:'reno7', basePrice:32000, launchYear:2022 },
  { brand:'oppo', model:'reno8', basePrice:34000, launchYear:2023 },
  { brand:'oppo', model:'reno10', basePrice:38000, launchYear:2024 },
  { brand:'oppo', model:'reno11', basePrice:42000, launchYear:2024 },

  // SAMSUNG (lots)
  { brand:'samsung', model:'galaxy s21', basePrice:55000, launchYear:2021 },
  { brand:'samsung', model:'galaxy s22', basePrice:65000, launchYear:2022 },
  { brand:'samsung', model:'galaxy s23', basePrice:75000, launchYear:2023 },
  { brand:'samsung', model:'galaxy s24', basePrice:85000, launchYear:2024 },

  { brand:'samsung', model:'galaxy a52', basePrice:26000, launchYear:2021 },
  { brand:'samsung', model:'galaxy a53', basePrice:28000, launchYear:2022 },
  { brand:'samsung', model:'galaxy a54', basePrice:32000, launchYear:2023 },
  { brand:'samsung', model:'galaxy a73', basePrice:36000, launchYear:2022 },

  { brand:'samsung', model:'galaxy m32', basePrice:15000, launchYear:2021 },
  { brand:'samsung', model:'galaxy m33', basePrice:17000, launchYear:2022 },
  { brand:'samsung', model:'galaxy m34', basePrice:18000, launchYear:2023 },
  { brand:'samsung', model:'galaxy m54', basePrice:22000, launchYear:2024 },

  // XIAOMI
  { brand:'xiaomi', model:'redmi note 10', basePrice:15000, launchYear:2021 },
  { brand:'xiaomi', model:'redmi note 11', basePrice:16000, launchYear:2022 },
  { brand:'xiaomi', model:'redmi note 12', basePrice:18000, launchYear:2023 },
  { brand:'xiaomi', model:'redmi note 13', basePrice:20000, launchYear:2024 },

  { brand:'xiaomi', model:'redmi 11', basePrice:12000, launchYear:2022 },
  { brand:'xiaomi', model:'redmi 12', basePrice:14000, launchYear:2023 },
  { brand:'xiaomi', model:'redmi 13c', basePrice:13000, launchYear:2024 },

  { brand:'xiaomi', model:'mi 11x', basePrice:30000, launchYear:2021 },
  { brand:'xiaomi', model:'mi 12 pro', basePrice:50000, launchYear:2022 },
  { brand:'xiaomi', model:'mi 13 pro', basePrice:70000, launchYear:2023 },

  // REALME
  { brand:'realme', model:'narzo 50', basePrice:14000, launchYear:2022 },
  { brand:'realme', model:'narzo 60', basePrice:16000, launchYear:2023 },
  { brand:'realme', model:'narzo 70', basePrice:18000, launchYear:2024 },

  { brand:'realme', model:'realme 9', basePrice:15000, launchYear:2022 },
  { brand:'realme', model:'realme 10', basePrice:17000, launchYear:2023 },
  { brand:'realme', model:'realme 11', basePrice:20000, launchYear:2024 },

  { brand:'realme', model:'gt master', basePrice:28000, launchYear:2021 },
  { brand:'realme', model:'gt 2', basePrice:32000, launchYear:2022 },
  { brand:'realme', model:'gt 6', basePrice:36000, launchYear:2024 },

  // VIVO
  { brand:'vivo', model:'v20', basePrice:24000, launchYear:2021 },
  { brand:'vivo', model:'v25', basePrice:28000, launchYear:2022 },
  { brand:'vivo', model:'v27', basePrice:32000, launchYear:2023 },
  { brand:'vivo', model:'v29', basePrice:35000, launchYear:2024 },

  { brand:'vivo', model:'y20', basePrice:13000, launchYear:2021 },
  { brand:'vivo', model:'y36', basePrice:16000, launchYear:2023 },
  { brand:'vivo', model:'y56', basePrice:18000, launchYear:2024 },

  // ONEPLUS
  { brand:'oneplus', model:'nord', basePrice:28000, launchYear:2021 },
  { brand:'oneplus', model:'nord ce 2', basePrice:30000, launchYear:2022 },
  { brand:'oneplus', model:'nord ce 3', basePrice:32000, launchYear:2023 },
  { brand:'oneplus', model:'nord 3', basePrice:35000, launchYear:2024 },

  { brand:'oneplus', model:'11', basePrice:60000, launchYear:2023 },
  { brand:'oneplus', model:'12', basePrice:65000, launchYear:2024 },

  // APPLE
  { brand:'apple', model:'iphone 11', basePrice:50000, launchYear:2019 },
  { brand:'apple', model:'iphone 12', basePrice:60000, launchYear:2020 },
  { brand:'apple', model:'iphone 13', basePrice:70000, launchYear:2021 },
  { brand:'apple', model:'iphone 14', basePrice:80000, launchYear:2022 },
  { brand:'apple', model:'iphone 15', basePrice:90000, launchYear:2023 },

  // POCO
  { brand:'poco', model:'x3', basePrice:18000, launchYear:2021 },
  { brand:'poco', model:'x5', basePrice:20000, launchYear:2023 },
  { brand:'poco', model:'f4', basePrice:30000, launchYear:2022 },
  { brand:'poco', model:'f5', basePrice:35000, launchYear:2023 },
  { brand:'poco', model:'m4', basePrice:15000, launchYear:2022 },
  { brand:'poco', model:'m6', basePrice:17000, launchYear:2024 },

  // MOTOROLA
  { brand:'motorola', model:'g52', basePrice:15000, launchYear:2022 },
  { brand:'motorola', model:'g62', basePrice:17000, launchYear:2023 },
  { brand:'motorola', model:'g72', basePrice:20000, launchYear:2024 },

  { brand:'motorola', model:'edge 30', basePrice:35000, launchYear:2022 },
  { brand:'motorola', model:'edge 40', basePrice:40000, launchYear:2023 },
  { brand:'motorola', model:'edge 50', basePrice:45000, launchYear:2024 },

  // IQOO
  { brand:'iqoo', model:'z6', basePrice:15000, launchYear:2022 },
  { brand:'iqoo', model:'z7', basePrice:18000, launchYear:2023 },
  { brand:'iqoo', model:'z9', basePrice:20000, launchYear:2024 },

  { brand:'iqoo', model:'neo 7', basePrice:30000, launchYear:2023 },
  { brand:'iqoo', model:'neo 9', basePrice:35000, launchYear:2024 },
];

async function seed() {
  await mongoose.connect(MONGO_URI);

  await Device.deleteMany(); // optional reset

  await Device.insertMany(devices);

  console.log("✅ Devices seeded");
  process.exit();
}

seed();