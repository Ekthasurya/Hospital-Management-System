// controllers/prescriptionController.js
const Prescription = require("../models/Prescription");
const Patient = require("../models/Patient");

// simple sequence generator based on count (naive)
const makePrescriptionId = async (tenantId) => {
  const count = await Prescription.countDocuments({ tenantId });
  const seq = (count + 1).toString().padStart(4, "0");
  return `${tenantId}-RX-${seq}`;
};

exports.createPrescription = async (req, res, next) => {
  try {
    const tenantId = req.body.tenantId || req.user.tenantId;
    const { patientId, items, templateName } = req.body;
    if (!patientId || !items || !Array.isArray(items) || items.length === 0) return res.status(400).json({ message: "Invalid payload" });

    // ensure patient exists
    const patient = await Patient.findOne({ _id: patientId, tenantId });
    if (!patient) return res.status(404).json({ message: "Patient not found" });

    const prescriptionId = await makePrescriptionId(tenantId);
    const p = await Prescription.create({
      tenantId,
      prescriptionId,
      patientId,
      doctorId: req.user.id,
      items,
      templateName,
    });

    res.status(201).json({ message: "Prescription created", data: p });
  } catch (err) {
    next(err);
  }
};

exports.listPrescriptions = async (req, res, next) => {
  try {
    const tenantId = req.user.tenantId;
    const { patientId } = req.query;
    const filter = { tenantId };
    if (patientId) filter.patientId = patientId;
    const data = await Prescription.find(filter).populate("patientId").populate("doctorId");
    res.json({ data });
  } catch (err) {
    next(err);
  }
};
