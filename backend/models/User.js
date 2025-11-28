// models/User.js
const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  tenantId: { type: String, required: true, index: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  username: { type: String, required: true }, // auto-generated
  email: { type: String, required: true },
  phone: { type: String },
  department: { type: String },
  specialization: { type: String },
  roles: { type: [String], default: [] }, // e.g., ['DOCTOR']
  passwordHash: { type: String, required: true },
  status: { type: String, enum: ["ACTIVE", "INACTIVE", "LOCKED", "PASSWORD_EXPIRED"], default: "ACTIVE" },
  passwordHistory: { type: [String], default: [] },
  forcePasswordChange: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

UserSchema.index({ tenantId: 1, email: 1 }, { unique: true });

module.exports = mongoose.model("User", UserSchema);
