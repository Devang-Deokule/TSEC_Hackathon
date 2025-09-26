const mongoose = require('mongoose');
const { connectDB, Inventory } = require('./lib/db');

async function resetAlerts() {
  try {
    await connectDB();
    console.log('Connected to MongoDB for resetting alerts');

    const result = await Inventory.updateMany({}, { $unset: { lastAlertSent: '' } });
    console.log(`Reset lastAlertSent for ${result.modifiedCount} inventory items`);

    console.log('Reset completed');
    process.exit(0);
  } catch (error) {
    console.error('Reset error:', error);
    process.exit(1);
  }
}

resetAlerts();
