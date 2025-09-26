const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/blood_donation';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('Connected to MongoDB');
  
  const userSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    bloodType: { type: String, required: true },
    dateOfBirth: { type: Date, required: true },
    location: { type: String, required: true },
    password: { type: String, required: true },
    role: { type: String, default: 'donor' },
    createdAt: { type: Date, default: Date.now },
    resetToken: String,
    resetTokenExpiry: Date,
  });

  const User = mongoose.model('User', userSchema);

  const users = await User.find().lean();
  console.log('Users in blood_donation.users collection:');
  console.log(JSON.stringify(users, null, 2));

  mongoose.connection.close();
})
.catch(err => {
  console.error('Error connecting to MongoDB:', err);
  process.exit(1);
});
