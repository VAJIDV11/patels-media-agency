/**
 * Restrict route access to specific user roles.
 * @param  {...string} roles Allowed roles (e.g. 'admin', 'team', 'user')
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied for role '${req.user?.role || 'unknown'}'`,
      });
    }
    next();
  };
};
