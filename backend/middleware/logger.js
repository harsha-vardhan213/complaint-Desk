// Lightweight logger for API activity; morgan handles console logging via server.js
// This module can be extended to write logs to a file or external service.
const fs = require("fs");
const path = require("path");

const logStream = fs.createWriteStream(path.join(__dirname, "..", "activity.log"), {
  flags: "a",
});

const activityLogger = (req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    const line = `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms - user:${req.user ? req.user._id : "guest"}\n`;
    logStream.write(line);
  });
  next();
};

module.exports = activityLogger;
