const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { connectDB, User, Donation } = require('./lib/db');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/blood_donation';

const sampleDonors = [
  {
    fullName: 'John Doe',
    email: 'john.doe@example.com',
    phone: '123-456-7890',
    bloodType: 'A-',
    dateOfBirth: new Date('1990-01-01'),
    location: 'Mumbai',
    password: 'password123', // Will be hashed
    role: 'donor',
  },
  {
    fullName: 'Jane Smith',
    email: 'jane.smith@example.com',
    phone: '098-765-4321',
    bloodType: 'B-',
    dateOfBirth: new Date('1985-05-15'),
    location: 'Delhi',
    password: 'password123',
    role: 'donor',
  },
  {
    fullName: 'Bob Johnson',
    email: 'bob.johnson@example.com',
    phone: '111-222-3333',
    bloodType: 'AB-',
    dateOfBirth: new Date('1995-10-20'),
    location: 'Bangalore',
    password: 'password123',
    role: 'donor',
  },
  {
    fullName: 'Alice Brown',
    email: 'alice.brown@example.com',
    phone: '444-555-6666',
    bloodType: 'O-',
    dateOfBirth: new Date('1988-03-10'),
    location: 'Chennai',
    password: 'password123',
    role: 'donor',
  },
  // Add one with recent donation to test filtering
  {
    fullName: 'Recent Donor',
    email: 'recent.donor@example.com',
    phone: '777-888-9999',
    bloodType: 'A-',
    dateOfBirth: new Date('1992-07-05'),
    location: 'Mumbai',
    password: 'password123',
    role: 'donor',
  },
];

async function seedDonors() {
  try {
    await connectDB();
    console.log('Connected to MongoDB for donor seeding');

    for (const donorData of sampleDonors) {
      const existing = await User.findOne({ email: donorData.email });
      if (existing) {
        console.log(`Donor ${donorData.email} already exists`);
        continue;
      }

      const hashedPassword = await bcrypt.hash(donorData.password, 12);
      const donor = new User({
        ...donorData,
        password: hashedPassword,
      });
      await donor.save();
      console.log(`Created donor: ${donor.fullName} (${donor.bloodType})`);

      // Add a recent donation for the last one to test filtering
      if (donorData.fullName === 'Recent Donor') {
        const recentDonation = new Donation({
          userId: donor._id,
          date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
          center: 'Test Center',
          bloodType: donor.bloodType,
          amount: '450 ml',
          status: 'Completed',
          notes: 'Test donation',
        });
        await recentDonation.save();
        console.log(`Added recent donation for ${donor.fullName}`);
      }
    }

    console.log('Donor seeding completed');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seedDonors();
