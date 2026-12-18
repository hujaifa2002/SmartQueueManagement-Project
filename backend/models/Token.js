import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  tokenNumber: { type: String, required: true },
  sequence: { type: Number, required: true },
  dateKey: { type: String, required: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  status: { type: String, enum: ['waiting', 'serving', 'completed', 'skipped', 'cancelled'], default: 'waiting' },
  calledAt: Date,
  completedAt: Date
}, { timestamps: true });
schema.index({ service: 1, dateKey: 1, sequence: 1 }, { unique: true });
export default mongoose.model('Token', schema);
