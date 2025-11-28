// models/Patient.js
const mongoose = require("mongoose");

const PatientSchema = new mongoose.Schema({
  tenantId: { type: String, required: true, index: true },
  patientId: { type: String, required: true, unique: true }, // {tenantId}-P-001
  name: { type: String, required: true },
  dob: { type: Date },
  gender: { type: String },
  bloodGroup: { type: String },
  contact: { type: String },
  email: { type: String },
  address: { type: String },
  emergencyContact: { type: String },
  photoUrl: { type: String },
  type: { type: String, enum: ["OPD", "IPD"], default: "OPD" },
  department: { type: String },
  assignedDoctorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now },
});

PatientSchema.index({ tenantId: 1, patientId: 1 }, { unique: true });

module.exports = mongoose.model("Patient", PatientSchema);
