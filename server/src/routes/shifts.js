import { Router } from 'express';
import Shift from '../models/Shift.js';

const router = Router();

// Create shift
router.post('/', async (req, res) => {
  try {
    const shift = await Shift.create(req.body);
    req.io.emit('shift:created', shift);
    res.status(201).json(shift);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// List by team
router.get('/team/:teamId', async (req, res) => {
  const list = await Shift.find({ team: req.params.teamId }).populate('worker', 'name');
  res.json(list);
});

// Update
router.put('/:id', async (req, res) => {
  try {
    const updated = await Shift.findByIdAndUpdate(req.params.id, req.body, { new: true });
    req.io.emit('shift:updated', updated);
    res.json(updated);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// Delete
router.delete('/:id', async (req, res) => {
  try {
    await Shift.findByIdAndDelete(req.params.id);
    req.io.emit('shift:deleted', { id: req.params.id });
    res.json({ ok: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

export default router;
