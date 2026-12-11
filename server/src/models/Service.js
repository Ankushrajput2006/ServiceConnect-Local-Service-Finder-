const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
  category: { type: String, required: true, trim: true, maxlength: 60, index: true },
  description: { type: String, required: true, trim: true, minlength: 15, maxlength: 1000 },
  city: { type: String, required: true, trim: true, maxlength: 100, index: true },
  price: { type: Number, required: true, min: 1, max: 100000 },
  priceUnit: { type: String, trim: true, maxlength: 30, default: 'service' },
  image: { type: String, trim: true, default: '' },
  ratingAvg: { type: Number, min: 0, max: 5, default: 0 },
  reviewCount: { type: Number, min: 0, default: 0 },
  active: { type: Boolean, default: true }
}, { timestamps: true });

serviceSchema.index({ active: 1, city: 1, category: 1, ratingAvg: -1 });

module.exports = mongoose.model('Service', serviceSchema);
