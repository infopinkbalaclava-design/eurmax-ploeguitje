import { Router } from 'express';
import Message from '../models/Message.js';

const router = Router();

router.get('/team/:teamId', async (req, res) => {
  const list = await Message.find({ team: req.params.teamId }).sort({ createdAt: 1 }).populate('author', 'name');
  res.json(list);
});

router.post('/', async (req, res) => {
  try {
    const m = await Message.create(req.body);
    req.io.emit('chat:message', m);
    res.status(201).json(m);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

export default router;
