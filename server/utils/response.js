const success = (data) => ({ success: true, data });
const error = (code, message, statusCode = 500) => ({
  success: false,
  error: { code, message },
  statusCode
});

module.exports = { success, error };