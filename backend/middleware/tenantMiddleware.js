// middleware/tenantMiddleware.js
// Sets req.tenantId based on JWT claim or a header 'x-tenant-id'
const jwt = require("jsonwebtoken");

const tenantMiddleware = (req, res, next) => {
  // Priority: header -> jwt
  const headerTenant = req.header("x-tenant-id");
  if (headerTenant) {
    req.tenantId = headerTenant;
    return next();
  }

  // try to parse Authorization Bearer token
  const auth = req.header("Authorization");
  if (auth && auth.startsWith("Bearer ")) {
    const token = auth.split(" ")[1];
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET || "secret");
      if (payload && payload.tid) {
        req.tenantId = payload.tid;
      }
    } catch (err) {
      // ignore; leave tenant undefined
    }
  }
  next();
};

module.exports = tenantMiddleware;
