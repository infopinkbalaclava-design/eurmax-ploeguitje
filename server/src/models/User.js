import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  githubId: { type: String },
  teams: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Team' }],
  role: { type: String, enum: ['admin', 'worker'], default: 'worker' }
}, { timestamps: true });

export default mongoose.model('User', UserSchema);
