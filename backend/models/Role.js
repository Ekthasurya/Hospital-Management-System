// models/Role.js
const mongoose = require("mongoose");

const RoleSchema = new mongoose.Schema({
  tenantId: { type: String }, // optional: roles can be tenant-specific
  name: { type: String, required: true },
  description: { type: String },
  inherits: { type: [String], default: [] }, // role names to inherit
  permissions: { type: [String], default: [] }, // permission codes like PATIENT:CREATE
});

module.exports = mongoose.model("Role", RoleSchema);
