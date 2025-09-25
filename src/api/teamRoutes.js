import express from 'express';
import { Role, Member, Shift, Team } from '../models/databaseSchema.js';

const router = express.Router();

// Create a new team
router.post('/teams', async (req, res) => {
  try {
    const { name, description, logo } = req.body;
    const team = new Team({ name, description, logo });
    await team.save();
    res.status(201).json(team);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all teams
router.get('/teams', async (req, res) => {
  try {
    const teams = await Team.find().populate('members').populate('shifts');
    res.status(200).json(teams);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update a team
router.put('/teams/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const team = await Team.findByIdAndUpdate(id, updates, { new: true });
    res.status(200).json(team);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete a team
router.delete('/teams/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await Team.findByIdAndDelete(id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a new shift
router.post('/shifts', async (req, res) => {
  try {
    const { team, date, startTime, endTime, assignedMembers } = req.body;
    const shift = new Shift({ team, date, startTime, endTime, assignedMembers });
    await shift.save();
    res.status(201).json(shift);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all shifts for a team
router.get('/teams/:teamId/shifts', async (req, res) => {
  try {
    const { teamId } = req.params;
    const shifts = await Shift.find({ team: teamId }).populate('assignedMembers');
    res.status(200).json(shifts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update a shift
router.put('/shifts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const shift = await Shift.findByIdAndUpdate(id, updates, { new: true });
    res.status(200).json(shift);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete a shift
router.delete('/shifts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await Shift.findByIdAndDelete(id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a new member
router.post('/members', async (req, res) => {
  try {
    const { name, email, role, team } = req.body;
    const member = new Member({ name, email, role, team });
    await member.save();
    res.status(201).json(member);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all members for a team
router.get('/teams/:teamId/members', async (req, res) => {
  try {
    const { teamId } = req.params;
    const members = await Member.find({ team: teamId }).populate('role');
    res.status(200).json(members);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update a member
router.put('/members/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const member = await Member.findByIdAndUpdate(id, updates, { new: true });
    res.status(200).json(member);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete a member
router.delete('/members/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await Member.findByIdAndDelete(id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;