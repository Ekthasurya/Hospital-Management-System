// controllers/patientController.js
const Patient = require("../models/Patient");

// helper to generate sequential-like patientId (simple)
const makePatientId = async (tenantId) => {
  // This approach is naive: counts existing documents to create a sequential id.
  const count = await Patient.countDocuments({ tenantId });
  const seq = (count + 1).toString().padStart(4, "0");
  return `${tenantId}-P-${seq}`;
};

exports.registerPatient = async (req, res, next) => {
  try {
    const tenantId = req.body.tenantId || req.user.tenantId;
    const { name, dob, gender, bloodGroup, contact, address, emergencyContact, type, department } = req.body;
    if (!name) return res.status(400).json({ message: "Name required" });

    const patientId = await makePatientId(tenantId);
    const patient = await Patient.create({
      tenantId,
      patientId,
      name,
      dob,
      gender,
      bloodGroup,
      contact,
      address,
      emergencyContact,
      type: type || "OPD",
      department,
    });
    res.status(201).json({ message: "Patient registered", data: patient });
  } catch (err) {
    next(err);
  }
};

exports.searchPatients = async (req, res, next) => {
  try {
    const tenantId = req.user.tenantId;
    const { q, type, department, doctorId, page = 1 } = req.query;
    const filter = { tenantId };
    if (q) {
      const regex = new RegExp(q, "i");
      filter.$or = [{ name: regex }, { patientId: regex }, { contact: regex }, { email: regex }];
    }
    if (type) filter.type = type;
    if (department) filter.department = department;
    if (doctorId) filter.assignedDoctorId = doctorId;
    const pageSize = 20;
    const data = await Patient.find(filter).skip((page - 1) * pageSize).limit(pageSize);
    res.json({ data });
  } catch (err) {
    next(err);
  }
};

exports.getPatient = async (req, res, next) => {
  try {
    const tenantId = req.user.tenantId;
    const patient = await Patient.findOne({ _id: req.params.id, tenantId });
    if (!patient) return res.status(404).json({ message: "Patient not found" });
    res.json({ data: patient });
  } catch (err) {
    next(err);
  }
};
