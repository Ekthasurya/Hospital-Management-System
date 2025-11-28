// routes/userRoutes.js
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const userController = require("../controllers/userController");

router.use(authMiddleware);

// HOSPITAL_ADMIN or SUPER_ADMIN required to create users
router.post("/", roleMiddleware(["HOSPITAL_ADMIN", "SUPER_ADMIN"]), userController.createUser);

router.get("/", roleMiddleware(["HOSPITAL_ADMIN", "SUPER_ADMIN"]), userController.getUsers);
router.get("/:id", roleMiddleware(["HOSPITAL_ADMIN", "SUPER_ADMIN"]), userController.getUser);

module.exports = router;
