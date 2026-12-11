const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function authenticate(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return next(Object.assign(new Error('Please sign in to continue.'), { status: 401 }));
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user || !user.active) return next(Object.assign(new Error('This account is unavailable.'), { status: 401 }));
    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(Object.assign(new Error('Your session has expired. Please sign in again.'), { status: 401 }));
    }
    return next(error);
  }
}

function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(Object.assign(new Error('You do not have permission to do that.'), { status: 403 }));
    }
    return next();
  };
}

module.exports = { authenticate, authorize };
