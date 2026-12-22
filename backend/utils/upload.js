const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const multer = require("multer");

const UPLOAD_DIR = path.join(__dirname, "..", "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Only these image types are accepted. The file extension is taken from this list,
// never from the uploaded file name, so nobody can upload e.g. an .html file.
const ALLOWED_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const name = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ALLOWED_TYPES[file.mimetype]}`;
    cb(null, name);
  },
});

const fileFilter = (_req, file, cb) => {
  if (ALLOWED_TYPES[file.mimetype]) return cb(null, true);
  const error = new Error("Only JPG, PNG and WEBP images are allowed");
  error.status = 400;
  cb(error);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024, files: 6 },
});

// Turns multer's file objects into what we store in the database.
const toImageRecords = (files = []) =>
  files.map((file) => ({ filename: file.filename, path: `/uploads/${file.filename}` }));

// Deletes stored images from disk (used when a property is deleted or its images are replaced).
const removeImages = (images = []) => {
  for (const image of images) {
    const filename = path.basename(image.filename || "");
    if (!filename) continue;
    fs.unlink(path.join(UPLOAD_DIR, filename), (err) => {
      if (err && err.code !== "ENOENT") console.error("Could not delete image:", err.message);
    });
  }
};

module.exports = { upload, toImageRecords, removeImages, UPLOAD_DIR };
