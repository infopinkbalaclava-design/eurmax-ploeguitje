import { Router } from 'express';
import Post from '../models/Post.js';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const p = await Post.create(req.body);
    req.io.emit('post:created', p);
    res.status(201).json(p);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.get('/team/:teamId', async (req, res) => {
  const list = await Post.find({ team: req.params.teamId }).populate('author', 'name');
  res.json(list);
});

router.post('/:id/comments', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Not found' });
    post.comments.push({ author: req.body.author, text: req.body.text });
    await post.save();
    req.io.emit('post:commented', { postId: post._id, comment: post.comments[post.comments.length - 1] });
    res.json(post);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

export default router;
