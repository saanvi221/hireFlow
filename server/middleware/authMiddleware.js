import jwt from "jsonwebtoken";
import User from "../models/User.js";

/**
 * Create an Error instance with an HTTP status code for centralized error handling.
 */
const createAuthError = (message) => {
  const error = new Error(message);
  error.statusCode = 401;
  return error;
};

/**
 * Verify JWT from the HttpOnly `token` cookie and attach the user to `req.user`.
 */
export const protect = async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return next(createAuthError("Not authorized, no authentication token"));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return next(createAuthError("Not authorized, user no longer exists"));
    }

    req.user = user;
    next();
  } catch (error) {
    return next(createAuthError("Not authorized, invalid or expired token"));
  }
};
