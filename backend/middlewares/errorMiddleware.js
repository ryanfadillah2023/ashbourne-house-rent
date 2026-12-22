const multer = require("multer");

// 404 for unknown API routes.
const notFound = (req, res) => {
  res.status(404).send({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// One place that turns errors into clean JSON responses.
// Internal details are logged on the server, never sent to the client.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const messages = {
      LIMIT_FILE_SIZE: "Each image must be 5 MB or smaller",
      LIMIT_FILE_COUNT: "You can upload at most 6 images",
      LIMIT_UNEXPECTED_FILE: "Unexpected file field",
    };
    return res.status(400).send({ success: false, message: messages[err.code] || err.message });
  }

  if (err.name === "ValidationError") {
    const message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
    return res.status(400).send({ success: false, message });
  }

  if (err.name === "CastError") {
    return res.status(400).send({ success: false, message: "Invalid ID" });
  }

  if (err.code === 11000) {
    return res.status(409).send({ success: false, message: "This email is already registered" });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).send({ success: false, message: "Invalid JSON body" });
  }

  if (err.status && err.status < 500) {
    return res.status(err.status).send({ success: false, message: err.message });
  }

  console.error(err);
  return res.status(500).send({ success: false, message: "Something went wrong, please try again" });
};

module.exports = { notFound, errorHandler };
