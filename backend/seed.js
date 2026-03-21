/**
 * seed.js
 * Populates the database with sample collectors for local development.
 * Run: node seed.js
 *
 * Requires MONGODB_URI to be set in ../.env
 */

require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const User = require('./models/User');
const Collector = require('./models/Collector');

const SEED_COLLECTORS = [
  {
    email: 'raj.electronics@example.com',
    fullName: 'Raj Kumar',
    businessName: 'Raj Electronics Scrap',
    city: 'delhi',
    minDamageScore: 0,
    maxDamageScore: 40,
    phone: '+91 98100 00001',
  },
  {
    email: 'mumbai.scraps@example.com',
    fullName: 'Priya Sharma',
    businessName: 'Mumbai Mobile Recycle Co.',
    city: 'mumbai',
    minDamageScore: 30,
    maxDamageScore: 80,
    phone: '+91 98200 00002',
  },
  {
    email: 'heavydamage.blr@example.com',
    fullName: 'Suresh Nair',
    businessName: 'BLR Heavy Damage Buyers',
    city: 'bangalore',
    minDamageScore: 60,
    maxDamageScore: 100,
    phone: '+91 98300 00003',
  },
  {
    email: 'allconditions.delhi@example.com',
    fullName: 'Amar Singh',
    businessName: 'Delhi All-Condition Scrap',
    city: 'delhi',
    minDamageScore: 0,
    maxDamageScore: 100,
    phone: '+91 98400 00004',
  },
  {
    email: 'chennai.mobile@example.com',
    fullName: 'Kavitha Raj',
    businessName: 'Chennai Mobile Recyclers',
    city: 'chennai',
    minDamageScore: 20,
    maxDamageScore: 65,
    phone: '+91 98500 00005',
  },
  {
    email: 'pune.scrap@example.com',
    fullName: 'Ravi Joshi',
    businessName: 'Pune Scrap Hub',
    city: 'pune',
    minDamageScore: 40,
    maxDamageScore: 90,
    phone: '+91 98600 00006',
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    let created = 0;
    for (const data of SEED_COLLECTORS) {
      // Upsert User
      const user = await User.findOneAndUpdate(
        { email: data.email },
        {
          email: data.email,
          fullName: data.fullName,
          role: 'COLLECTOR',
          supabaseUid: `seed-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        },
        { upsert: true, new: true }
      );

      // Upsert Collector
      await Collector.findOneAndUpdate(
        { userId: user._id },
        {
          userId: user._id,
          businessName: data.businessName,
          city: data.city,
          phone: data.phone,
          minDamageScore: data.minDamageScore,
          maxDamageScore: data.maxDamageScore,
          isActive: true,
        },
        { upsert: true, new: true }
      );

      console.log(`  ✔ ${data.businessName} (${data.city}) [${data.minDamageScore}–${data.maxDamageScore}]`);
      created++;
    }

    console.log(`\n🌱 Seeded ${created} collectors successfully.`);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected.');
  }
};

seed();
