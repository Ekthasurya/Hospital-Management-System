// utils/tokenGenerator.js
const { v4: uuidv4 } = require("uuid");

exports.generateToken = (prefix = "") => {
  // short unique token
  return (prefix ? prefix + "_" : "") + uuidv4();
};
