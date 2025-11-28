// controllers/hospitalController.js
const Hospital = require("../models/Hospital");
const Token = require("../models/Token");
const { generateToken } = require("../utils/tokenGenerator");
const { sendMail } = require("../utils/email");
const { v4: uuidv4 } = require("uuid");

exports.registerHospital = async (req, res, next) => {
  try {
    const { name, address, contact, adminEmail, phone, licenseNumber, domain } = req.body;
    if (!name || !adminEmail || !licenseNumber) return res.status(400).json({ message: "Missing required fields" });

    // unique license check
    const existing = await Hospital.findOne({ licenseNumber });
    if (existing) return res.status(409).json({ message: "License already registered" });

    const tenantId = uuidv4();
    const hospital = await Hospital.create({
      name,
      address,
      contact,
      adminEmail,
      phone,
      licenseNumber,
      tenantId,
      domain,
      status: "PENDING",
    });

    // create email verification token
    const tokenValue = generateToken("verify");
    const t = await Token.create({
      tenantId,
      token: tokenValue,
      type: "EMAIL_VERIFICATION",
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24), // 24 hours
    });

    // send verification email
    const activationUrl = `${process.env.FRONTEND_URL || "http://localhost:5173"}/activate?token=${tokenValue}`;
    const html = `<p>Hello,</p>
      <p>Please activate your hospital account by clicking the link below:</p>
      <p><a href="${activationUrl}">${activationUrl}</a></p>`;

    await sendMail(adminEmail, "Activate your HMS hospital account", html);

    return res.status(201).json({ message: "Hospital registered. Check admin email to activate.", tenantId });
  } catch (err) {
    next(err);
  }
};

exports.verifyHospital = async (req, res, next) => {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ message: "Token required" });
    const dbToken = await Token.findOne({ token, type: "EMAIL_VERIFICATION" });
    if (!dbToken || dbToken.expiresAt < new Date()) return res.status(400).json({ message: "Invalid or expired token" });
    const hospital = await Hospital.findOne({ tenantId: dbToken.tenantId });
    if (!hospital) return res.status(404).json({ message: "Hospital not found" });
    hospital.status = "VERIFIED";
    await hospital.save();
    // token consumed
    await dbToken.deleteOne();
    return res.json({ message: "Hospital verified" });
  } catch (err) {
    next(err);
  }
};
