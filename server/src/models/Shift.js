import mongoose from 'mongoose';

const ShiftSchema = new mongoose.Schema({
  team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
  worker: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  start: { type: Date, required: true },
  end: { type: Date, required: true },
  role: { type: String }
}, { timestamps: true });

export default mongoose.model('Shift', ShiftSchema);
