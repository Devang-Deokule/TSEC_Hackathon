import mongoose from 'mongoose';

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

export { Alert };
