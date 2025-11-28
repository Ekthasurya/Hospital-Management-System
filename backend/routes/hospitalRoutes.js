// routes/hospitalRoutes.js
const express = require("express");
const router = express.Router();
const { registerHospital, verifyHospital } = require("../controllers/hospitalController");

// public registration
router.post("/register", registerHospital);

// token verification (POST body { token })
router.post("/verify", verifyHospital);

module.exports = router;
