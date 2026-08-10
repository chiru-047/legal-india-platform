const roleMiddleware = (...roles) => {
  // Flatten the array in case roles is passed as roleMiddleware(['admin', 'citizen'])
  const flatRoles = roles.flat();
  return (req, res, next) => {
    if (!req.user || !flatRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access forbidden: Insufficient permissions' });
    }
    next();
  };
};

module.exports = roleMiddleware;
