// models/Prescription.js
const mongoose = require("mongoose");

const ItemSchema = new mongoose.Schema({
  medicineName: String,
  dosage: String,
  frequency: String,
  duration: String,
  instructions: String,
});

const PrescriptionSchema = new mongoose.Schema({
  tenantId: { type: String, required: true, index: true },
  prescriptionId: { type: String, required: true, unique: true }, // {tenantId}-RX-001
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [ItemSchema],
  templateName: { type: String },
  createdAt: { type: Date, default: Date.now },
});

PrescriptionSchema.index({ tenantId: 1, prescriptionId: 1 }, { unique: true });

module.exports = mongoose.model("Prescription", PrescriptionSchema);
