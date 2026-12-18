import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { Server } from 'socket.io';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import serviceRoutes from './routes/services.js';
import queueRoutes from './routes/queue.js';

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173' } });
app.set('io', io);
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '20kb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', message: 'Smart Queue API is running' }));
app.use('/api/auth', authRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/queue', queueRoutes);
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.code === 11000) return res.status(409).json({ message: 'Duplicate record. Please try again.' });
  res.status(500).json({ message: 'Server error. Please try again.' });
});
io.on('connection', socket => {
  socket.on('joinService', serviceId => {
    if (typeof serviceId === 'string' && /^[a-f\d]{24}$/i.test(serviceId)) socket.join(`service:${serviceId}`);
  });
});
const port = process.env.PORT || 5000;
connectDB().then(() => server.listen(port, () => console.log(`API running on http://localhost:${port}`)))
  .catch(err => { console.error('Startup failed:', err.message); process.exit(1); });
