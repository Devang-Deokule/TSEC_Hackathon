const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/blood_donation';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('Connected to MongoDB');

  const donationSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true },
    center: { type: String, required: true },
    bloodType: { type: String, required: true },
    amount: { type: String, default: '450 ml' },
    status: { type: String, enum: ['Scheduled', 'Completed', 'Cancelled'], default: 'Scheduled' },
    notes: { type: String },
    createdAt: { type: Date, default: Date.now },
  });

  const Donation = mongoose.models.Donation || mongoose.model('Donation', donationSchema);

  // Sample donations for user Chinmay Nagap (_id: 68d66d79f739c407f772b153, bloodType: A+)
  const sampleDonations = [
    {
      userId: '68d66d79f739c407f772b153',
      date: new Date('2024-01-15'),
      center: 'Lilavati Hospital Blood Bank',
      bloodType: 'A+',
      amount: '450 ml',
      status: 'Completed',
      notes: 'First time donor',
    },
    {
      userId: '68d66d79f739c407f772b153',
      date: new Date('2023-11-20'),
      center: 'KEM Hospital Blood Centre',
      bloodType: 'A+',
      amount: '450 ml',
      status: 'Completed',
      notes: 'Regular donation',
    },
    {
      userId: '68d66f9ef739c407f772b158', // Test User full ID, bloodType: O+
      date: new Date('2023-08-10'),
      center: 'Nair Hospital Blood Bank',
      bloodType: 'O+',
      amount: '450 ml',
      status: 'Completed',
      notes: 'Emergency donation',
    },
  ];

  // Clear existing donations for clean test
  await Donation.deleteMany({});

  // Insert sample
  const inserted = await Donation.insertMany(sampleDonations);
  console.log('Inserted sample donations:', inserted.length);

  mongoose.connection.close();
})
.catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
