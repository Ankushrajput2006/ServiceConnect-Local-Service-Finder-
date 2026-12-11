const express = require('express');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate, authorize('provider'));

router.get('/dashboard', async (req, res, next) => {
  try {
    const [services, bookings] = await Promise.all([
      Service.find({ provider: req.user.id }).sort({ createdAt: -1 }).lean(),
      Booking.find({ provider: req.user.id }).populate([
        { path: 'service', select: 'title city price priceUnit category' },
        { path: 'customer', select: 'name email phone' }
      ]).sort({ date: -1 }).lean()
    ]);
    res.json({ services, bookings });
  } catch (error) { next(error); }
});

router.post('/services', async (req, res, next) => {
  try {
    const { title, category, description, city, price, priceUnit = 'service', image = '' } = req.body;
    const service = await Service.create({ provider: req.user.id, title, category, description, city, price, priceUnit, image });
    res.status(201).json({ service });
  } catch (error) { next(error); }
});

router.patch('/services/:id', async (req, res, next) => {
  try {
    const allowed = ['title', 'category', 'description', 'city', 'price', 'priceUnit', 'image', 'active'];
    const update = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    if (!Object.keys(update).length) return res.status(400).json({ message: 'Provide at least one service field to update.' });
    const service = await Service.findOneAndUpdate({ _id: req.params.id, provider: req.user.id }, update, { new: true, runValidators: true });
    if (!service) return res.status(404).json({ message: 'Service not found.' });
    res.json({ service });
  } catch (error) { next(error); }
});

module.exports = router;
