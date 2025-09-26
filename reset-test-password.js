const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/blood_donation';

mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB for password reset');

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

    const testEmail = 'test2@example.com';
    const newPassword = 'password123'; // New known password

    const user = await User.findOne({ email: testEmail });
    if (!user) {
      console.log('User not found:', testEmail);
      process.exit(1);
    }

    console.log('User found:', user.email);

    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password
    user.password = hashedPassword;
    await user.save();

    console.log('Password reset successfully for', testEmail);
    console.log('New password: ' + newPassword);
    console.log('You can now login with email: test2@example.com and password: password123');

    mongoose.connection.close();
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
