const express = require('express');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const Service = require('../models/Service');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate, authorize('user'));

router.post('/', async (req, res, next) => {
  try {
    const { bookingId, rating, comment } = req.body;
    if (!bookingId || !rating || !comment) return res.status(400).json({ message: 'Booking, rating, and review are required.' });
    const score = Number(rating);
    if (!Number.isInteger(score) || score < 1 || score > 5) return res.status(400).json({ message: 'Rating must be a whole number from 1 to 5.' });
    const booking = await Booking.findOne({ _id: bookingId, customer: req.user.id, status: 'completed' });
    if (!booking) return res.status(400).json({ message: 'Only completed bookings can be reviewed.' });
    const review = await Review.create({
      service: booking.service, booking: booking._id, customer: booking.customer,
      provider: booking.provider, rating: score, comment
    });
    const stats = await Review.aggregate([
      { $match: { service: booking.service } },
      { $group: { _id: '$service', ratingAvg: { $avg: '$rating' }, reviewCount: { $sum: 1 } } }
    ]);
    await Service.findByIdAndUpdate(booking.service, { ratingAvg: stats[0].ratingAvg, reviewCount: stats[0].reviewCount });
    res.status(201).json({ review });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'You have already reviewed this booking.' });
    next(error);
  }
});

module.exports = router;
