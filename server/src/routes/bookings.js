const express = require('express');
const Booking = require('../models/Booking');
const Service = require('../models/Service');
const Review = require('../models/Review');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
const bookingPopulate = [
  { path: 'service', select: 'title city price priceUnit category' },
  { path: 'customer', select: 'name email phone' },
  { path: 'provider', select: 'name email phone' }
];

router.use(authenticate);

router.post('/', authorize('user'), async (req, res, next) => {
  try {
    const { serviceId, date, time, notes = '' } = req.body;
    if (!serviceId || !date || !time) return res.status(400).json({ message: 'Service, preferred date, and time are required.' });
    const service = await Service.findOne({ _id: serviceId, active: true }).populate('provider', 'active');
    if (!service || !service.provider?.active) return res.status(404).json({ message: 'This service is no longer available.' });
    const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(date));
    const requestedDate = dateParts
      ? new Date(Number(dateParts[1]), Number(dateParts[2]) - 1, Number(dateParts[3]))
      : new Date(Number.NaN);
    const isValidDate = dateParts
      && requestedDate.getFullYear() === Number(dateParts[1])
      && requestedDate.getMonth() === Number(dateParts[2]) - 1
      && requestedDate.getDate() === Number(dateParts[3]);
    if (!isValidDate || requestedDate < new Date(new Date().setHours(0, 0, 0, 0))) {
      return res.status(400).json({ message: 'Choose today or a future date.' });
    }
    const booking = await Booking.create({
      service: service._id, customer: req.user.id, provider: service.provider._id,
      date: requestedDate, time, notes
    });
    await booking.populate(bookingPopulate);
    res.status(201).json({ booking });
  } catch (error) { next(error); }
});

router.get('/mine', authorize('user'), async (req, res, next) => {
  try {
    const bookings = await Booking.find({ customer: req.user.id }).populate(bookingPopulate).sort({ date: -1 }).lean();
    const reviews = await Review.find({ customer: req.user.id }).select('booking rating comment').lean();
    const byBooking = new Map(reviews.map((review) => [String(review.booking), review]));
    res.json({ bookings: bookings.map((booking) => ({ ...booking, review: byBooking.get(String(booking._id)) || null })) });
  } catch (error) { next(error); }
});

router.patch('/:id/status', async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    const { status } = req.body;
    let allowed = [];
    if (req.user.role === 'provider' && String(booking.provider) === req.user.id) {
      if (booking.status === 'pending') allowed = ['accepted', 'rejected'];
      if (booking.status === 'accepted') allowed = ['completed'];
    } else if (req.user.role === 'user' && String(booking.customer) === req.user.id) {
      if (['pending', 'accepted'].includes(booking.status)) allowed = ['cancelled'];
    } else {
      return res.status(403).json({ message: 'You cannot update this booking.' });
    }
    if (!allowed.includes(status)) return res.status(400).json({ message: 'That status change is not allowed.' });
    booking.status = status;
    await booking.save();
    await booking.populate(bookingPopulate);
    res.json({ booking });
  } catch (error) { next(error); }
});

module.exports = router;
