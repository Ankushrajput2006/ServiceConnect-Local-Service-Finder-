const express = require('express');
const User = require('../models/User');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate, authorize('admin'));

router.get('/dashboard', async (_req, res, next) => {
  try {
    const [users, providers, services, activeBookings, userList, serviceList] = await Promise.all([
      User.countDocuments({ role: 'user' }), User.countDocuments({ role: 'provider' }),
      Service.countDocuments(), Booking.countDocuments({ status: { $in: ['pending', 'accepted'] } }),
      User.find({ role: { $ne: 'admin' } }).select('name email role city active createdAt').sort({ createdAt: -1 }).limit(100).lean(),
      Service.find().populate('provider', 'name').sort({ createdAt: -1 }).limit(100).lean()
    ]);
    res.json({ stats: { users, providers, services, activeBookings }, users: userList, serviceList });
  } catch (error) { next(error); }
});

router.patch('/users/:id/status', async (req, res, next) => {
  try {
    if (typeof req.body.active !== 'boolean') return res.status(400).json({ message: 'Set active to true or false.' });
    const user = await User.findOneAndUpdate({ _id: req.params.id, role: { $ne: 'admin' } }, { active: req.body.active }, { new: true }).select('name email role active');
    if (!user) return res.status(404).json({ message: 'Community account not found.' });
    res.json({ user });
  } catch (error) { next(error); }
});

router.patch('/services/:id/status', async (req, res, next) => {
  try {
    if (typeof req.body.active !== 'boolean') return res.status(400).json({ message: 'Set active to true or false.' });
    const service = await Service.findByIdAndUpdate(req.params.id, { active: req.body.active }, { new: true });
    if (!service) return res.status(404).json({ message: 'Service not found.' });
    res.json({ service });
  } catch (error) { next(error); }
});

module.exports = router;
