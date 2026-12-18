import User from "../models/User.js";
import generateToken, { getTokenCookieOptions } from "../utils/generateToken.js";

const ALLOWED_REGISTER_ROLES = ["candidate", "recruiter"];

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

/**
 * POST /api/auth/register
 * Register a candidate or recruiter account and set an HttpOnly JWT cookie.
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return next(createHttpError("Name, email, and password are required", 400));
    }

    const assignedRole = role || "candidate";
    if (!ALLOWED_REGISTER_ROLES.includes(assignedRole)) {
      return next(
        createHttpError("Invalid role. Self-registration is only allowed for candidate or recruiter", 400)
      );
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return next(createHttpError("An account with this email already exists", 409));
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: assignedRole,
    });

    generateToken(res, user._id);

    res.status(201).json({
      success: true,
      data: { user: formatUser(user) },
      message: "User registered successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 * Authenticate user credentials and issue an HttpOnly JWT cookie.
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(createHttpError("Email and password are required", 400));
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
    if (!user || !(await user.matchPassword(password))) {
      return next(createHttpError("Invalid email or password", 401));
    }

    generateToken(res, user._id);

    res.status(200).json({
      success: true,
      data: { user: formatUser(user) },
      message: "Login successful",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/logout
 * Clear the authentication cookie.
 */
export const logout = (req, res) => {
  const { httpOnly, secure, sameSite } = getTokenCookieOptions();
  res.clearCookie("token", { httpOnly, secure, sameSite });

  res.status(200).json({
    success: true,
    data: null,
    message: "Logged out successfully",
  });
};

/**
 * GET /api/auth/me
 * Return the currently authenticated user profile.
 */
export const getMe = (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
    message: "Current user retrieved successfully",
  });
};
