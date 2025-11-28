// models/Token.js
const mongoose = require("mongoose");

const TokenSchema = new mongoose.Schema({
  tenantId: { type: String },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  token: { type: String, required: true },
  type: { type: String, enum: ["EMAIL_VERIFICATION", "PASSWORD_RESET"], required: true },
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
});

TokenSchema.index({ token: 1 }, { unique: true });

module.exports = mongoose.model("Token", TokenSchema);
