const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/blood_donation';

mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB for password test');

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

    // Test for specific user
    const testEmail = 'test2@example.com';
    const testPassword = 'password123'; // The new password after reset

    const user = await User.findOne({ email: testEmail });
    if (!user) {
      console.log('User not found:', testEmail);
      process.exit(1);
    }

    console.log('User found:', user.email);
    console.log('Stored hash preview:', user.password.substring(0, 20) + '...');

    const isMatch = await bcrypt.compare(testPassword, user.password);
    console.log('Password match:', isMatch);

    if (isMatch) {
      console.log('SUCCESS: The password matches the stored hash. Login should work.');
    } else {
      console.log('FAIL: Password does not match. Try the forgot password flow to reset it.');
    }

    mongoose.connection.close();
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
