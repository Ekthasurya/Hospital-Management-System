// utils/logger.js
const winston = require("winston");

const logger = winston.createLogger({
  level: "info",
  transports: [
    new winston.transports.Console({ format: winston.format.simple() }),
    // Add file transports in production as needed
  ],
});

module.exports = logger;
