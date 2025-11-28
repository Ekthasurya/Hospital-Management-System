// middleware/abacMiddleware.js
// Example ABAC middleware that checks user's department matches resource department
// Usage: abacMiddleware((req) => req.params.patientId, (user, resource) => user.department === resource.department)
const Patient = require("../models/Patient");

const abacDepartmentMatch = async (req, res, next) => {
  try {
    // req.user must include department
    if (!req.user || !req.user.department) return res.status(403).json({ message: "ABAC: no department in user" });
    const patientId = req.params.id || req.params.patientId;
    if (!patientId) return res.status(400).json({ message: "ABAC: missing resource id" });
    const patient = await Patient.findById(patientId);
    if (!patient) return res.status(404).json({ message: "Resource not found" });
    if (patient.department !== req.user.department && !req.user.roles.includes("HOSPITAL_ADMIN")) {
      return res.status(403).json({ message: "Forbidden by ABAC: department mismatch" });
    }
    // attach resource
    req.resource = patient;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { abacDepartmentMatch };
