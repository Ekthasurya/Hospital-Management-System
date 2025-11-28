// middleware/roleMiddleware.js
// usage: roleMiddleware(['HOSPITAL_ADMIN','SUPER_ADMIN'])
module.exports = (requiredRoles = []) => (req, res, next) => {
  const userRoles = (req.user && req.user.roles) || [];
  const has = requiredRoles.some((r) => userRoles.includes(r));
  if (!has) return res.status(403).json({ message: "Forbidden - insufficient role" });
  next();
};
