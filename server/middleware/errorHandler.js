const { error } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Don't expose secrets
  const message = err.message || 'Internal server error';
  const statusCode = err.statusCode || 500;
  const code = err.code || 'INTERNAL_ERROR';

  res.status(statusCode).json(error(code, message, statusCode));
};

module.exports = errorHandler;