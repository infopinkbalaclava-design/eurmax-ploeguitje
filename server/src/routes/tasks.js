import { Router } from 'express';
import Task from '../models/Task.js';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const t = await Task.create(req.body);
    req.io.emit('task:created', t);
    res.status(201).json(t);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.get('/team/:teamId', async (req, res) => {
  const list = await Task.find({ team: req.params.teamId }).populate('assignees', 'name');
  res.json(list);
});

router.put('/:id', async (req, res) => {
  try {
    const updated = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    req.io.emit('task:updated', updated);
    res.json(updated);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    req.io.emit('task:deleted', { id: req.params.id });
    res.json({ ok: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

export default router;
