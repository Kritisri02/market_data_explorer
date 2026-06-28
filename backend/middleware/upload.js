/**
 * upload.js
 * Multer v2 configuration.
 * Files are saved to ./uploads/ and renamed to "latest.feather"
 * so there is always exactly one active file on disk.
 */
const { diskStorage } = require("multer");
const multer = require("multer");
const path = require("path");

const storage = diskStorage({
  destination: (req, file, cb) =>
    cb(null, path.join(__dirname, "../uploads")),
  filename: (req, file, cb) => cb(null, "latest.feather"),
});

const fileFilter = (req, file, cb) => {
  if (file.originalname.endsWith(".feather")) {
    cb(null, true);
  } else {
    cb(new Error("Only .feather files are accepted."), false);
  }
};

// multer v2 exports { diskStorage, memoryStorage, MulterError }
// The factory function is the module's default callable export.
module.exports = multer({ storage, fileFilter });
