// models/Hospital.js
const mongoose = require("mongoose");

const HospitalSchema = new mongoose.Schema({
  name: { type: String, required: true },
  domain: { type: String }, // used for admin username admin@{hospital-domain}
  address: { type: String },
  contact: { type: String },
  adminEmail: { type: String, required: true },
  phone: { type: String },
  licenseNumber: { type: String, required: true, unique: true },
  tenantId: { type: String, required: true, unique: true }, // UUID
  status: { type: String, enum: ["PENDING", "VERIFIED", "ACTIVE", "SUSPENDED", "INACTIVE"], default: "PENDING" },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Hospital", HospitalSchema);
