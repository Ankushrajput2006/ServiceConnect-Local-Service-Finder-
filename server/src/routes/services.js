const express = require('express');
const Service = require('../models/Service');
const Review = require('../models/Review');

const router = express.Router();
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/', async (req, res, next) => {
  try {
    const { city, category, rating, q, sort = 'rating' } = req.query;
    const filter = { active: true };
    if (city) filter.city = { $regex: escapeRegex(String(city).trim()), $options: 'i' };
    if (category) filter.category = { $regex: `^${escapeRegex(String(category).trim())}$`, $options: 'i' };
    if (rating !== undefined && rating !== '') {
      const minimum = Number(rating);
      if (!Number.isFinite(minimum) || minimum < 0 || minimum > 5) return res.status(400).json({ message: 'Rating filter must be between 0 and 5.' });
      filter.ratingAvg = { $gte: minimum };
    }
    if (q) {
      const query = escapeRegex(String(q).trim());
      filter.$or = [{ title: { $regex: query, $options: 'i' } }, { description: { $regex: query, $options: 'i' } }];
    }
    const sortMap = { rating: { ratingAvg: -1, reviewCount: -1 }, price_low: { price: 1 }, price_high: { price: -1 }, newest: { createdAt: -1 } };
    const services = await Service.find(filter).populate('provider', 'name city verified').sort(sortMap[sort] || sortMap.rating).limit(60).lean();
    res.json({ services });
  } catch (error) { next(error); }
});

router.get('/:id/reviews', async (req, res, next) => {
  try {
    const service = await Service.findOne({ _id: req.params.id, active: true }).select('_id');
    if (!service) return res.status(404).json({ message: 'Service not found.' });
    const reviews = await Review.find({ service: service._id }).populate('customer', 'name').sort({ createdAt: -1 }).limit(50).lean();
    res.json({ reviews });
  } catch (error) { next(error); }
});

module.exports = router;
