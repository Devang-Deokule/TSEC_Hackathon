const mongoose = require('mongoose');
const { connectDB, User, Donation } = require('./lib/db');

async function testDonorFinding() {
  try {
    await connectDB();
    console.log('Connected to MongoDB for donor finding test');

    // Test for O-
    const bloodType = 'O-';
    const donors = await User.find({ bloodType, role: 'donor' }).select('fullName email bloodType _id');
    console.log(`Found ${donors.length} donors for ${bloodType}:`, donors.map(d => ({ name: d.fullName, email: d.email })));

    const eligibleDonors = [];
    for (const donor of donors) {
      const lastDonation = await Donation.findOne({ 
        userId: donor._id, 
        status: 'Completed',
        date: { $gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) } 
      }).sort({ date: -1 });
      console.log(`For ${donor.fullName}: Last donation:`, lastDonation ? lastDonation.date : 'None');

      if (!lastDonation) {
        eligibleDonors.push(donor);
      }
    }

    console.log(`Eligible donors for ${bloodType}:`, eligibleDonors.length);
    console.log('Test completed');
    process.exit(0);
  } catch (error) {
    console.error('Test error:', error);
    process.exit(1);
  }
}

testDonorFinding();
