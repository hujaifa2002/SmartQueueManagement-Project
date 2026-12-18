import mongoose from 'mongoose';
const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  prefix: { type: String, required: true, uppercase: true, maxlength: 3 },
  averageMinutes: { type: Number, default: 10, min: 1 },
  active: { type: Boolean, default: true }
}, { timestamps: true });
export default mongoose.model('Service', serviceSchema);
