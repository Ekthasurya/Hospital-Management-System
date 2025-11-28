// controllers/authController.js
const User = require("../models/User");
const Hospital = require("../models/Hospital");
const Token = require("../models/Token");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { generateToken } = require("../utils/tokenGenerator");
const { sendMail } = require("../utils/email");
const { v4: uuidv4 } = require("uuid");

const ACCESS_EXPIRES_IN = "1h";
const REFRESH_EXPIRES_DAYS = 7;

const signAccessToken = (user) => {
  const payload = {
    sub: user._id.toString(),
    tid: user.tenantId,
    roles: user.roles,
  };
  return jwt.sign(payload, process.env.JWT_SECRET || "secret", { expiresIn: ACCESS_EXPIRES_IN });
};

exports.registerAdminForHospital = async (tenantId, hospitalAdminEmail) => {
  // called internally after hospital create if you want auto admin creation
  const password = uuidv4().slice(0, 8) + "A1!";
  const hash = await bcrypt.hash(password, 10);
  const username = `admin@${tenantId}`;
  const user = await User.create({
    tenantId,
    firstName: "Admin",
    lastName: "User",
    username,
    email: hospitalAdminEmail,
    passwordHash: hash,
    roles: ["HOSPITAL_ADMIN"],
    forcePasswordChange: true,
  });
  // send email with password
  const html = `<p>Your admin account created. Username: ${username} <br/>Temporary password: ${password}</p>`;
  await sendMail(hospitalAdminEmail, "HMS Admin account", html);
  return user;
};

exports.login = async (req, res, next) => {
  try {
    const { usernameOrEmail, password } = req.body;
    if (!usernameOrEmail || !password) return res.status(400).json({ message: "Missing credentials" });

    // find user by email or username across tenant (assuming tenant header present)
    const query = { $or: [{ email: usernameOrEmail }, { username: usernameOrEmail }] };
    // If tenant header present, restrict to that tenant
    if (req.header("x-tenant-id")) query.tenantId = req.header("x-tenant-id");

    const user = await User.findOne(query);
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) return res.status(401).json({ message: "Invalid credentials" });

    const accessToken = signAccessToken(user);
    const refreshToken = generateToken("refresh");

    // store refresh token in Token collection for revocation (optional)
    await Token.create({
      tenantId: user.tenantId,
      userId: user._id,
      token: refreshToken,
      type: "REFRESH_TOKEN",
      expiresAt: new Date(Date.now() + REFRESH_EXPIRES_DAYS * 24 * 3600 * 1000),
    });

    res.json({ accessToken, refreshToken, expiresIn: ACCESS_EXPIRES_IN });
  } catch (err) {
    next(err);
  }
};

exports.refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ message: "Refresh token required" });
    const dbToken = await Token.findOne({ token: refreshToken, type: "REFRESH_TOKEN" });
    if (!dbToken || dbToken.expiresAt < new Date()) return res.status(401).json({ message: "Invalid refresh token" });
    const user = await User.findById(dbToken.userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    const accessToken = jwt.sign({ sub: user._id.toString(), tid: user.tenantId, roles: user.roles }, process.env.JWT_SECRET || "secret", {
      expiresIn: ACCESS_EXPIRES_IN,
    });
    return res.json({ accessToken, expiresIn: ACCESS_EXPIRES_IN });
  } catch (err) {
    next(err);
  }
};

exports.logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) await Token.deleteOne({ token: refreshToken, type: "REFRESH_TOKEN" });
    return res.json({ message: "Logged out" });
  } catch (err) {
    next(err);
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email required" });
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "No user with that email" });
    const tokenValue = generateToken("pwreset");
    await Token.create({
      tenantId: user.tenantId,
      userId: user._id,
      token: tokenValue,
      type: "PASSWORD_RESET",
      expiresAt: new Date(Date.now() + 1000 * 60 * 60), // 1 hour
    });
    const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:5173"}/reset-password?token=${tokenValue}`;
    await sendMail(user.email, "Password reset", `<p>Reset here: <a href="${resetUrl}">${resetUrl}</a></p>`);
    return res.json({ message: "Password reset mail sent" });
  } catch (err) {
    next(err);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) return res.status(400).json({ message: "Token & new password are required" });
    const dbToken = await Token.findOne({ token, type: "PASSWORD_RESET" });
    if (!dbToken || dbToken.expiresAt < new Date()) return res.status(400).json({ message: "Invalid or expired token" });
    const user = await User.findById(dbToken.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    // check password reuse (last 3)
    const bcrypt = require("bcryptjs");
    for (const hist of user.passwordHistory.slice(-3)) {
      const match = await bcrypt.compare(newPassword, hist);
      if (match) return res.status(400).json({ message: "New password cannot match last 3 passwords" });
    }

    const hash = await bcrypt.hash(newPassword, 10);
    user.passwordHistory = [...(user.passwordHistory || []), user.passwordHash].slice(-10);
    user.passwordHash = hash;
    user.forcePasswordChange = false;
    await user.save();
    await Token.deleteOne({ _id: dbToken._id });
    // invalidate refresh tokens for the user
    await Token.deleteMany({ userId: user._id, type: "REFRESH_TOKEN" });
    return res.json({ message: "Password reset successful" });
  } catch (err) {
    next(err);
  }
};
