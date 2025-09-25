import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema({
  team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
  assignees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  title: { type: String, required: true },
  description: { type: String },
  dueDate: { type: Date },
  status: { type: String, enum: ['todo','in-progress','done'], default: 'todo' }
}, { timestamps: true });

export default mongoose.model('Task', TaskSchema);
