// routes/authRoutes.js
const express = require("express");
const router = express.Router();
const auth = require("../controllers/authController");

// login
router.post("/login", auth.login);

// refresh
router.post("/refresh", auth.refresh);

// logout
router.post("/logout", auth.logout);

// forgot/reset
router.post("/forgot", auth.forgotPassword);
router.post("/reset", auth.resetPassword);

module.exports = router;
