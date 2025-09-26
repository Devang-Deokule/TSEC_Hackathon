import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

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
  role: { type: String, enum: ['donor', 'hospital'], default: 'donor' },
  hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' }, // For hospital users
  resetToken: { type: String },
  resetTokenExpiry: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.models.User || mongoose.model('User', userSchema);

// Hospital Schema
const hospitalSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  hospitalId: { type: String, required: true, unique: true }, // Unique alphanumeric ID like 'H-001'
  location: { type: String, required: true },
  contactPhone: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  address: { type: String, required: true },
  capacity: { type: Number, default: 0 }, // Bed capacity or something
  createdAt: { type: Date, default: Date.now },
});

const Hospital = mongoose.models.Hospital || mongoose.model('Hospital', hospitalSchema);

// Donation Schema
const donationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  center: { type: String, required: true },
  hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' }, // Link to hospital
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
  centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  notes: { type: String },
  status: { type: String, enum: ['Scheduled', 'Confirmed', 'Completed', 'Cancelled'], default: 'Scheduled' },
  createdAt: { type: Date, default: Date.now },
});

const Appointment = mongoose.models.Appointment || mongoose.model('Appointment', appointmentSchema);

const inventorySchema = new mongoose.Schema({
  hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  bloodType: { type: String, required: true, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
  currentUnits: { type: Number, required: true, min: 0 },
  minimumThreshold: { type: Number, default: 30 },
  lastUpdated: { type: Date, default: Date.now },
  lastAlertSent: { type: Date },
});

const Inventory = mongoose.models.Inventory || mongoose.model('Inventory', inventorySchema);

// Emergency Schema
const emergencySchema = new mongoose.Schema({
  hospital: { type: String, required: true },
  hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  contactPhone: { type: String, required: true },
  donationType: { type: String, required: true, enum: ['blood', 'organ', 'plasma', 'platelets'] },
  bloodType: { 
    type: String, 
    validate: {
      validator: function(v: string) {
        return (this as any).donationType !== 'blood' || !!v;
      },
      message: 'Blood type is required for blood donations'
    }
  },
  organType: { 
    type: String, 
    validate: {
      validator: function(v: string) {
        return (this as any).donationType !== 'organ' || !!v;
      },
      message: 'Organ type is required for organ donations'
    }
  },
  patientAge: { type: Number, required: true, min: 0, max: 120 },
  unitsNeeded: { 
    type: Number, 
    min: 1,
    validate: {
      validator: function(v: number) {
        return (this as any).donationType !== 'blood' || !!v;
      },
      message: 'Units needed is required for blood donations'
    }
  },
  deadline: { type: String, required: true },
  reason: { type: String, required: true },
  location: { type: String, required: true },
  status: { type: String, enum: ['active', 'resolved'], default: 'active' },
  responders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  respondersCount: { type: Number, default: 0 },
  hospitalResponse: {
    status: { type: String, enum: ['pending', 'accepted', 'rejected'] },
    notes: { type: String },
    timestamp: { type: Date, default: Date.now }
  },
  createdAt: { type: Date, default: Date.now },
});

const Emergency = mongoose.models.Emergency || mongoose.model('Emergency', emergencySchema);

// Alert Schema
const alertsSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  type: { type: String, enum: ['inventory_alert', 'hospital_response', 'high_demand', 'match_update'], required: true },
  bloodType: { type: String, required: false },
  currentUnits: { type: Number, required: false },
  donorsAlerted: { type: Number, default: 0 },
  message: { type: String, required: true },
  status: { type: String, enum: ['sent', 'failed', 'pending', 'accepted', 'rejected'], default: 'sent' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  hospitalResponse: {
    status: { type: String, enum: ['pending', 'accepted', 'rejected'] },
    notes: { type: String },
    timestamp: { type: Date }
  },
  location: {
    name: { type: String },
    distance: { type: String }, // e.g., "2.3 miles"
    coordinates: { type: [Number], index: '2dsphere' } // [lng, lat] for geospatial
  },
  read: { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now },
});

const Alert = mongoose.models.Alert || mongoose.model('Alert', alertsSchema);

// Connect to MongoDB
export const connectDB = async () => {
  if (mongoose.connections[0].readyState) return;
  await mongoose.connect(MONGODB_URI);
};

export { User, Hospital, Donation, Appointment, Emergency, Inventory, Alert };
