// Simple Express + Socket.io server for Team Shift Manager
import 'dotenv/config';
import process from 'node:process';
import express from 'express';
import http from 'http';
import cors from 'cors';
import mongoose from 'mongoose';
import { Server as SocketIOServer } from 'socket.io';

import shiftsRouter from './src/routes/shifts.js';
import tasksRouter from './src/routes/tasks.js';
import postsRouter from './src/routes/posts.js';
import chatRouter from './src/routes/chat.js';
import notificationsRouter from './src/routes/notifications.js';

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

// Socket.io events: simple chat and notifications
io.on('connection', (socket) => {
  socket.on('chat:message', (msg) => {
    io.emit('chat:message', msg);
  });
  socket.on('notify', (payload) => {
    io.emit('notify', payload);
  });
});

// Attach io to request for controllers that want to emit
app.use((req, res, next) => { req.io = io; next(); });

// Routes
app.use('/api/shifts', shiftsRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/posts', postsRouter);
app.use('/api/chat', chatRouter);
app.use('/api/notifications', notificationsRouter);

// Health
app.get('/health', (req, res) => {
  console.log('Health endpoint was hit');
  res.json({ ok: true });
});

// Start
const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/teamshift';

mongoose.connect(MONGO_URI).then(() => {
  server.listen(PORT, '0.0.0.0', () => console.log(`API listening on http://localhost:${PORT}`));
}).catch((err) => {
  console.error('MongoDB connection error:', err.message);
  process.exit(1);
});
