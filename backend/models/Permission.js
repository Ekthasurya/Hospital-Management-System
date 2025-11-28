// models/Permission.js
const mongoose = require("mongoose");

const PermissionSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true }, // e.g., PATIENT:CREATE
  description: { type: String },
});

module.exports = mongoose.model("Permission", PermissionSchema);
