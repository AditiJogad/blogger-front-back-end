const ApiError = require('../utils/api-error');

const notFoundHandler = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

const errorHandler = (error, _req, res, _next) => {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Internal server error.';
  let details = error.details || null;

  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed.';
    details = Object.values(error.errors).map((item) => item.message);
  }

  if (error.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${error.path}.`;
  }

  if (error.code === 11000) {
    statusCode = 409;
    message = 'Duplicate value already exists.';
    details = error.keyValue;
  }

  res.status(statusCode).json({
    ok: false,
    message,
    ...(details ? { details } : {}),
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
