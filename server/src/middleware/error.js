const ApiError = require('../utils/errors');

function notFound(req, res, next) {
  next(new ApiError(404, `No route matches ${req.method} ${req.originalUrl}`));
}

function errorHandler(error, req, res, next) {
  let status = error.status || 500;
  let message = error.message || 'Something went wrong on our side.';
  let details = error.details;

  if (error.name === 'CastError') {
    status = 400;
    message = 'That id does not look valid.';
  }

  if (error.code === 11000) {
    status = 409;
    const field = Object.keys(error.keyPattern || { value: 1 })[0];
    message = `That ${field} is already in use.`;
  }

  if (error.name === 'ValidationError') {
    status = 400;
    message = 'Some fields need attention.';
    details = Object.values(error.errors || {}).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  }

  if (status >= 500 && process.env.NODE_ENV !== 'test') {
    console.error('[error]', error);
  }

  if (res.headersSent) return next(error);

  return res.status(status).json({
    error: {
      code: status,
      message,
      ...(details ? { details } : {}),
    },
  });
}

module.exports = { notFound, errorHandler };
