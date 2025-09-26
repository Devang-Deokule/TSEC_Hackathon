const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/blood_donation';

// User Schema
const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  bloodType: { type: String, required: true },
  dateOfBirth: { type: Date, required: true },
  location: { type: String, required: true },
  password: { type: String, required: true },
  role: { type: String, default: 'donor' },
  resetToken: { type: String },
  resetTokenExpiry: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.models.User || mongoose.model('User', userSchema);

// Donation Schema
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

// Appointment Schema
const appointmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  time: { type: String, required: true },
  centerId: { type: String, required: true },
  notes: { type: String },
  status: { type: String, enum: ['Scheduled', 'Confirmed', 'Completed', 'Cancelled'], default: 'Scheduled' },
  createdAt: { type: Date, default: Date.now },
});

const Appointment = mongoose.models.Appointment || mongoose.model('Appointment', appointmentSchema);

const inventorySchema = new mongoose.Schema({
  bloodType: { type: String, required: true, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
  currentUnits: { type: Number, required: true, min: 0 },
  minimumThreshold: { type: Number, default: 30 },
  lastUpdated: { type: Date, default: Date.now },
  lastAlertSent: { type: Date },
});

// Emergency Schema
const emergencySchema = new mongoose.Schema({
  hospital: { type: String, required: true },
  contactPhone: { type: String, required: true },
  donationType: { type: String, required: true, enum: ['blood', 'organ', 'plasma', 'platelets'] },
  bloodType: { 
    type: String, 
    validate: {
      validator: function(v) {
        return this.donationType !== 'blood' || !!v;
      },
      message: 'Blood type is required for blood donations'
    }
  },
  organType: { 
    type: String, 
    validate: {
      validator: function(v) {
        return this.donationType !== 'organ' || !!v;
      },
      message: 'Organ type is required for organ donations'
    }
  },
  patientAge: { type: Number, required: true, min: 0, max: 120 },
  unitsNeeded: { 
    type: Number, 
    min: 1,
    validate: {
      validator: function(v) {
        return this.donationType !== 'blood' || !!v;
      },
      message: 'Units needed is required for blood donations'
    }
  },
  deadline: { type: String, required: true },
  reason: { type: String, required: true },
  location: { type: String, required: true },
  status: { type: String, enum: ['active', 'resolved'], default: 'active' },
  respondersCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

const Inventory = mongoose.models.Inventory || mongoose.model('Inventory', inventorySchema);
const Emergency = mongoose.models.Emergency || mongoose.model('Emergency', emergencySchema);

// Connect to MongoDB
const connectDB = async () => {
  if (mongoose.connections[0].readyState) return;
  await mongoose.connect(MONGODB_URI);
};

module.exports = { connectDB, User, Donation, Appointment, Emergency, Inventory };
