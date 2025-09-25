import { Router } from 'express';
import Notification from '../models/Notification.js';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const n = await Notification.create(req.body);
    // emit targeted or broadcast
    req.io.emit('notify', n);
    res.status(201).json(n);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.get('/team/:teamId', async (req, res) => {
  const list = await Notification.find({ team: req.params.teamId }).sort({ createdAt: -1 });
  res.json(list);
});

router.get('/user/:userId', async (req, res) => {
  const list = await Notification.find({ recipient: req.params.userId }).sort({ createdAt: -1 });
  res.json(list);
});

router.put('/:id/read', async (req, res) => {
  try {
    const updated = await Notification.findByIdAndUpdate(req.params.id, { read: true }, { new: true });
    res.json(updated);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

export default router;
