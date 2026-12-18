import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
const router = Router();
const issueToken = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '2d' });
const safeUser = (user) => ({ id: user._id, name: user.name, email: user.email, role: user.role });

router.post('/register',
  body('name').trim().isLength({ min: 2, max: 80 }),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ message: 'Please enter a valid name, email and password (8+ characters).' });
      const { name, email, password } = req.body;
      if (await User.findOne({ email })) return res.status(409).json({ message: 'Email is already registered' });
      const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), role: 'patient' });
      res.status(201).json({ token: issueToken(user), user: safeUser(user) });
    } catch (e) { next(e); }
  });

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(String(req.body.password || ''), user.password)))
      return res.status(401).json({ message: 'Incorrect email or password' });
    res.json({ token: issueToken(user), user: safeUser(user) });
  } catch (e) { next(e); }
});
router.get('/me', protect, (req, res) => res.json({ user: safeUser(req.user) }));
export default router;
