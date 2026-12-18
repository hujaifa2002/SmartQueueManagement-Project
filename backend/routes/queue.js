import { Router } from 'express';
import mongoose from 'mongoose';
import Token from '../models/Token.js';
import Service from '../models/Service.js';
import DailyCounter from '../models/DailyCounter.js';
import { protect, allowRoles } from '../middleware/auth.js';
const router = Router();
const todayKey = () => new Date().toISOString().slice(0, 10);
const populateToken = (q) => q.populate('service', 'name department averageMinutes').populate('patient', 'name email');

router.use(protect);
router.post('/', allowRoles('patient'), async (req, res, next) => {
  try {
    const service = await Service.findOne({ _id: req.body.serviceId, active: true });
    if (!service) return res.status(400).json({ message: 'Please select a valid department' });
    const dateKey = todayKey();
    const existing = await Token.findOne({ patient: req.user._id, service: service._id, dateKey, status: { $in: ['waiting', 'serving'] } });
    if (existing) return res.status(409).json({ message: 'You already have an active token for this department today', token: existing });
    const counter = await DailyCounter.findOneAndUpdate(
      { serviceId: service._id, dateKey }, { $inc: { value: 1 } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    const token = await Token.create({
      tokenNumber: `${service.prefix}${String(counter.value).padStart(3, '0')}`,
      sequence: counter.value, dateKey, patient: req.user._id, service: service._id
    });
    const populated = await populateToken(Token.findById(token._id));
    req.app.get('io').to(`service:${service._id}`).emit('queueUpdated', { serviceId: String(service._id) });
    res.status(201).json(populated);
  } catch (e) { next(e); }
});
router.get('/mine', allowRoles('patient'), async (req, res, next) => {
  try {
    const tokens = await populateToken(Token.find({ patient: req.user._id }).sort({ createdAt: -1 }).limit(20));
    const enriched = await Promise.all(tokens.map(async t => {
      const ahead = await Token.countDocuments({ service: t.service._id, dateKey: t.dateKey, status: 'waiting', sequence: { $lt: t.sequence } });
      const avg = t.service.averageMinutes || 10;
      return { ...t.toObject(), peopleAhead: t.status === 'waiting' ? ahead : 0, estimatedWaitMinutes: t.status === 'waiting' ? ahead * avg : 0 };
    }));
    res.json(enriched);
  } catch (e) { next(e); }
});
router.get('/service/:serviceId', allowRoles('staff', 'admin'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.serviceId)) return res.status(400).json({ message: 'Invalid service' });
    const dateKey = todayKey();
    const tokens = await populateToken(Token.find({ service: req.params.serviceId, dateKey, status: { $in: ['waiting', 'serving'] } }).sort({ sequence: 1 }));
    res.json(tokens);
  } catch (e) { next(e); }
});
router.post('/:serviceId/call-next', allowRoles('staff', 'admin'), async (req, res, next) => {
  try {
    const serviceId = req.params.serviceId;
    const current = await Token.findOne({ service: serviceId, dateKey: todayKey(), status: 'serving' });
    if (current) return res.status(409).json({ message: 'Complete or skip the current patient first' });
    const next = await Token.findOneAndUpdate(
      { service: serviceId, dateKey: todayKey(), status: 'waiting' },
      { $set: { status: 'serving', calledAt: new Date() } },
      { sort: { sequence: 1 }, new: true }
    );
    if (!next) return res.status(404).json({ message: 'No patients are waiting' });
    req.app.get('io').to(`service:${serviceId}`).emit('queueUpdated', { serviceId });
    res.json(await populateToken(Token.findById(next._id)));
  } catch (e) { next(e); }
});
async function updateStatus(req, res, next, status) {
  try {
    const token = await Token.findById(req.params.tokenId);
    if (!token) return res.status(404).json({ message: 'Token not found' });
    if (!['waiting', 'serving'].includes(token.status)) return res.status(409).json({ message: 'This token is no longer active' });
    token.status = status;
    if (status === 'completed') token.completedAt = new Date();
    await token.save();
    req.app.get('io').to(`service:${token.service}`).emit('queueUpdated', { serviceId: String(token.service) });
    res.json(await populateToken(Token.findById(token._id)));
  } catch (e) { next(e); }
}
router.patch('/:tokenId/complete', allowRoles('staff', 'admin'), (req, res, next) => updateStatus(req, res, next, 'completed'));
router.patch('/:tokenId/skip', allowRoles('staff', 'admin'), (req, res, next) => updateStatus(req, res, next, 'skipped'));
router.patch('/:tokenId/cancel', allowRoles('patient'), async (req, res, next) => {
  try {
    const token = await Token.findOne({ _id: req.params.tokenId, patient: req.user._id });
    if (!token) return res.status(404).json({ message: 'Token not found' });
    if (token.status !== 'waiting') return res.status(409).json({ message: 'Only waiting tokens can be cancelled' });
    token.status = 'cancelled'; await token.save();
    req.app.get('io').to(`service:${token.service}`).emit('queueUpdated', { serviceId: String(token.service) });
    res.json(token);
  } catch (e) { next(e); }
});
export default router;
