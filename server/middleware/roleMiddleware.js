/**
 * Restrict route access to users whose `req.user.role` is included in `roles`.
 */
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      const error = new Error("Forbidden: you do not have permission to access this resource");
      error.statusCode = 403;
      return next(error);
    }
    next();
  };
};
