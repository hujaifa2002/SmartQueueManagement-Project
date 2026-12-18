import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  dateKey: { type: String, required: true },
  value: { type: Number, default: 0 }
});
schema.index({ serviceId: 1, dateKey: 1 }, { unique: true });
export default mongoose.model('DailyCounter', schema);
