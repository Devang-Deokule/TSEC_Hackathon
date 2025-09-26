const mongoose = require('mongoose');
const { connectDB, Inventory } = require('./lib/db');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/blood_donation';

const bloodTypes = [
  { bloodType: 'A+', currentUnits: 45, minimumThreshold: 20 },
  { bloodType: 'A-', currentUnits: 12, minimumThreshold: 15 },
  { bloodType: 'B+', currentUnits: 38, minimumThreshold: 18 },
  { bloodType: 'B-', currentUnits: 8, minimumThreshold: 12 },
  { bloodType: 'AB+', currentUnits: 22, minimumThreshold: 10 },
  { bloodType: 'AB-', currentUnits: 6, minimumThreshold: 8 },
  { bloodType: 'O+', currentUnits: 65, minimumThreshold: 30 },
  { bloodType: 'O-', currentUnits: 18, minimumThreshold: 25 },
];

async function seedInventory() {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    for (const bt of bloodTypes) {
      const existing = await Inventory.findOne({ bloodType: bt.bloodType });
      if (!existing) {
        const inventory = new Inventory({
          bloodType: bt.bloodType,
          currentUnits: bt.currentUnits,
          minimumThreshold: bt.minimumThreshold,
        });
        await inventory.save();
        console.log(`Created inventory for ${bt.bloodType}: ${bt.currentUnits} units`);
      } else {
        console.log(`Inventory for ${bt.bloodType} already exists: ${existing.currentUnits} units`);
      }
    }

    console.log('Inventory seeding completed');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seedInventory();
