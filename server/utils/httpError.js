/**
 * Create an Error instance with an HTTP status code for centralized error handling.
 */
export const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};
