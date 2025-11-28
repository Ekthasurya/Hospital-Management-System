// routes/patientRoutes.js
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const patientController = require("../controllers/patientController");

router.use(authMiddleware);

router.post("/", patientController.registerPatient);
router.get("/", patientController.searchPatients);
router.get("/:id", patientController.getPatient);

module.exports = router;
