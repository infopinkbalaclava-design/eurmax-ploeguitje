// Database Schema for Work Shift Manager

import mongoose from 'mongoose';

// Role Schema
const RoleSchema = new mongoose.Schema({
  name: { type: String, required: true }, // e.g., 'Head Admin', 'Admin', 'Member'
  permissions: [String], // List of permissions
});

// Member Schema
const MemberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  role: { type: mongoose.Schema.Types.ObjectId, ref: 'Role', required: true },
  team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
});

// Shift Schema
const ShiftSchema = new mongoose.Schema({
  team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
  date: { type: Date, required: true },
  startTime: { type: String, required: true }, // e.g., '09:00 AM'
  endTime: { type: String, required: true }, // e.g., '05:00 PM'
  assignedMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Member' }],
});

// Team Schema
const TeamSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  logo: { type: String }, // URL to team logo/avatar
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Member' }],
  shifts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Shift' }],
  announcements: [{
    title: { type: String, required: true },
    content: { type: String, required: true },
    date: { type: Date, default: Date.now },
  }],
});

export const Role = mongoose.model('Role', RoleSchema);
export const Member = mongoose.model('Member', MemberSchema);
export const Shift = mongoose.model('Shift', ShiftSchema);
export const Team = mongoose.model('Team', TeamSchema);
