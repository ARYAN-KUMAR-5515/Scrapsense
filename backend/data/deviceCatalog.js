const deviceCatalog = {
  apple: {
    "iphone 15": { basePrice: 70000, launchYear: 2023 },
    "iphone 14": { basePrice: 60000, launchYear: 2022 },
    "iphone 13": { basePrice: 50000, launchYear: 2021 },
    "iphone 12": { basePrice: 40000, launchYear: 2020 },
    "iphone 11": { basePrice: 30000, launchYear: 2019 },
    "iphone xr": { basePrice: 25000, launchYear: 2018 }
  },

  samsung: {
    "galaxy s23": { basePrice: 65000, launchYear: 2023 },
    "galaxy s22": { basePrice: 55000, launchYear: 2022 },
    "galaxy s21": { basePrice: 45000, launchYear: 2021 },
    "galaxy s20": { basePrice: 35000, launchYear: 2020 },
    "galaxy a73": { basePrice: 30000, launchYear: 2022 },
    "galaxy a52": { basePrice: 25000, launchYear: 2021 },
    "galaxy a32": { basePrice: 20000, launchYear: 2021 },
    "galaxy m32": { basePrice: 15000, launchYear: 2021 },
    "galaxy m13": { basePrice: 12000, launchYear: 2022 }
  },

  xiaomi: {
    "redmi note 13": { basePrice: 16000, launchYear: 2024 },
    "redmi note 12": { basePrice: 15000, launchYear: 2023 },
    "redmi note 11": { basePrice: 14000, launchYear: 2022 },
    "redmi note 10": { basePrice: 13000, launchYear: 2021 },
    "redmi 12": { basePrice: 11000, launchYear: 2023 },
    "mi 11x": { basePrice: 25000, launchYear: 2021 },
    "mi 10": { basePrice: 35000, launchYear: 2020 }
  },

  oppo: {
    "f25": { basePrice: 23000, launchYear: 2024 },
    "f23": { basePrice: 20000, launchYear: 2023 },
    "f21": { basePrice: 18000, launchYear: 2022 },
    "f19": { basePrice: 16000, launchYear: 2021 },
    "reno 8": { basePrice: 30000, launchYear: 2022 },
    "reno 7": { basePrice: 28000, launchYear: 2021 }
  },

  vivo: {
    "v29": { basePrice: 30000, launchYear: 2023 },
    "v27": { basePrice: 28000, launchYear: 2023 },
    "v25": { basePrice: 26000, launchYear: 2022 },
    "y100": { basePrice: 20000, launchYear: 2023 },
    "y75": { basePrice: 18000, launchYear: 2022 }
  },

  realme: {
    "narzo 70": { basePrice: 15000, launchYear: 2024 },
    "narzo 60": { basePrice: 14000, launchYear: 2023 },
    "narzo 50": { basePrice: 13000, launchYear: 2022 },
    "gt neo 3": { basePrice: 30000, launchYear: 2022 },
    "gt master": { basePrice: 25000, launchYear: 2021 }
  },

  oneplus: {
    "12": { basePrice: 65000, launchYear: 2024 },
    "11": { basePrice: 60000, launchYear: 2023 },
    "10r": { basePrice: 40000, launchYear: 2022 },
    "nord ce 3": { basePrice: 25000, launchYear: 2023 },
    "nord ce 2": { basePrice: 22000, launchYear: 2022 }
  }
};

module.exports = deviceCatalog;