// controllers/userController.js
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// create user (hospital admin only)
exports.createUser = async (req, res, next) => {
  try {
    const tenantId = req.body.tenantId || req.user.tenantId;
    const { firstName, lastName, email, phone, department, roles } = req.body;
    if (!firstName || !lastName || !email) return res.status(400).json({ message: "Missing fields" });

    // auto username: {first}.{last}@{tenantDomain or tenantId}
    const usernameDomain = tenantId;
    const username = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${usernameDomain}`;

    // temporary password
    const tempPwd = Math.random().toString(36).slice(-8) + "A1!";
    const hash = await bcrypt.hash(tempPwd, 10);

    const user = await User.create({
      tenantId,
      firstName,
      lastName,
      username,
      email,
      phone,
      department,
      roles: roles || ["RECEPTIONIST"],
      passwordHash: hash,
      forcePasswordChange: true,
    });

    // TODO: send welcome email with tempPwd using utils/email

    res.status(201).json({ message: "User created", data: { id: user._id, username } });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "User already exists" });
    next(err);
  }
};

exports.getUsers = async (req, res, next) => {
  try {
    const tenantId = req.user.tenantId;
    const users = await User.find({ tenantId }).select("-passwordHash -passwordHistory");
    res.json({ data: users });
  } catch (err) {
    next(err);
  }
};

exports.getUser = async (req, res, next) => {
  try {
    const tenantId = req.user.tenantId;
    const user = await User.findOne({ _id: req.params.id, tenantId }).select("-passwordHash -passwordHistory");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ data: user });
  } catch (err) {
    next(err);
  }
};
