// routes/prescriptionRoutes.js
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const prescriptionController = require("../controllers/prescriptionController");

router.use(authMiddleware);

router.post("/", prescriptionController.createPrescription);
router.get("/", prescriptionController.listPrescriptions);

module.exports = router;
