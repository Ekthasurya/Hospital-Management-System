// middleware/authMiddleware.js
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {
  try {
    const auth = req.header("Authorization");
    if (!auth || !auth.startsWith("Bearer ")) return res.status(401).json({ message: "No token" });
    const token = auth.split(" ")[1];
    const payload = jwt.verify(token, process.env.JWT_SECRET || "secret");
    // attach user basic info to req
    req.user = {
      id: payload.sub,
      roles: payload.roles || [],
      tenantId: payload.tid,
    };
    // optionally load full user
    // req.userDoc = await User.findById(payload.sub);
    next();
  } catch (err) {
    return res.status(401).json({ message: "Unauthorized", error: err.message });
  }
};

module.exports = authMiddleware;
