const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const { connectDB, User } = require('./lib/db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  console.log('Register request received:', req.body);
  
  try {
    const { fullName, email, phone, bloodType, dateOfBirth, location, password } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    console.log('Existing user for email:', email, 'Found:', existingUser ? 'Yes' : 'No');
    if (existingUser) {
      console.log('User already exists:', email);
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    console.log('Hashed password for', email, ':', hashedPassword.substring(0, 20) + '...');

    // Parse dateOfBirth to Date object
    const parsedDateOfBirth = new Date(dateOfBirth);
    if (isNaN(parsedDateOfBirth.getTime())) {
      return res.status(400).json({ error: 'Invalid date of birth' });
    }

    console.log('Saving new user:', { fullName, email });

    // Create user
    const user = new User({
      fullName,
      email,
      phone,
      bloodType,
      dateOfBirth: parsedDateOfBirth,
      location,
      password: hashedPassword,
    });

    await user.save();
    console.log('User saved successfully:', { id: user._id, fullName: user.fullName, email: user.email, passwordPreview: hashedPassword.substring(0, 20) + '...' });

    // Create token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || 'your_jwt_secret',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        bloodType: user.bloodType,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  console.log('Login request received:', req.body);
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    console.log('User found for email:', email, 'User:', user ? 'Yes' : 'No');
    if (!user) {
      console.log('No user found for email:', email);
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    console.log('Password match for user:', isMatch);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Create token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || 'your_jwt_secret',
      { expiresIn: '7d' }
    );

    console.log('Login successful for user:', user.email);
    res.json({
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        bloodType: user.bloodType,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Forgot password route
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal if email exists for security
      return res.status(200).json({ message: 'If the email exists, a reset link has been sent.' });
    }

    // Generate reset token
    const resetToken = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'your_jwt_secret',
      { expiresIn: '1h' }
    );

    // Set expiry (1 hour from now)
    const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000);

    // Save to user
    user.resetToken = resetToken;
    user.resetTokenExpiry = resetTokenExpiry;
    await user.save();

    // Send email with nodemailer
    const nodemailer = require('nodemailer');
    const transporter = nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const resetLink = `http://localhost:3000/reset-password?token=${resetToken}`;

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Password Reset - LifeLink',
      html: `
        <h2>Password Reset Request</h2>
        <p>You requested a password reset. Click the link below to set a new password:</p>
        <a href="${resetLink}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a>
        <p>This link expires in 1 hour.</p>
        <p>If you didn't request this, ignore this email.</p>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Reset email sent to: ${email}`);

    res.status(200).json({ message: 'If the email exists, a reset link has been sent.' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Reset password route
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Token and new password required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret');
    } catch (error) {
      return res.status(400).json({ error: 'Invalid or expired token' });
    }

    const user = await User.findOne({ 
      _id: decoded.userId, 
      resetToken: token, 
      resetTokenExpiry: { $gt: new Date() } 
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired token' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password and clear token
    user.password = hashedPassword;
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Middleware to verify token
const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret');
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Create admin user (temporary route for testing)
app.post('/api/create-admin', async (req, res) => {
  try {
    const existingAdmin = await User.findOne({ email: 'admin@hospital.com' });
    if (existingAdmin) {
      return res.json({ message: 'Admin already exists' });
    }

    const admin = new User({
      fullName: 'Hospital Admin',
      email: 'admin@hospital.com',
      phone: '+1-555-0123',
      bloodType: 'O+',
      dateOfBirth: new Date('1980-01-01'),
      location: 'Central Hospital',
      password: await bcrypt.hash('maharat123', 10),
      role: 'hospital'
    });

    await admin.save();
    console.log('Admin user created');
    res.json({ message: 'Admin created successfully' });
  } catch (error) {
    console.error('Create admin error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Protected route example
app.get('/api/dashboard', auth, async (req, res) => {
  try {
    console.log('Dashboard route accessed for user:', req.user.userId);
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Mock recent activity
    const recentActivity = [
      {
        type: 'donation',
        date: '2024-01-10',
        location: 'Central Hospital',
        status: 'completed'
      },
      {
        type: 'match',
        date: '2024-01-05',
        recipient: 'John Doe',
        status: 'matched'
      }
    ];

    // Mock upcoming matches
    const upcomingMatches = [
      {
        id: 1,
        urgency: 'critical',
        bloodType: user.bloodType,
        location: 'City Hospital',
        hospital: 'City Hospital',
        time: '2 hours ago'
      },
      {
        id: 2,
        urgency: 'high',
        bloodType: user.bloodType,
        location: 'General Hospital',
        hospital: 'General Hospital',
        time: '1 day ago'
      }
    ];

    res.json({
      user,
      stats: {
        totalDonations: 12,
        livesImpacted: 36,
        nextEligible: '2025-01-15',
      },
      recentActivity,
      upcomingMatches,
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Start server after DB connection
async function startServer() {
  try {
    await connectDB();
    console.log('MongoDB connected');
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err);
    process.exit(1);
  }
}

startServer();
