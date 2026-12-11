function notFound(req, _res, next) {
  next(Object.assign(new Error(`Route not found: ${req.method} ${req.originalUrl}`), { status: 404 }));
}

function errorHandler(error, _req, res, _next) {
  if (error.code === 11000) {
    return res.status(409).json({ message: 'An account with that email already exists.' });
  }
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    const message = error.name === 'ValidationError'
      ? Object.values(error.errors).map((item) => item.message).join(' ')
      : 'The requested record could not be found.';
    return res.status(error.name === 'CastError' ? 400 : 400).json({ message });
  }
  const status = error.status || 500;
  if (status >= 500) console.error(error);
  return res.status(status).json({ message: status >= 500 ? 'Something went wrong on our end.' : error.message });
}

module.exports = { notFound, errorHandler };
