// @ts-nocheck
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Configure storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let uploadDir;

    // Determine destination directory based on field name
    if (file.fieldname === "logoProgram") {
      uploadDir = "public/uploads/programs/logos";
    } else if (file.fieldname === "coordinatorSignature") {
      uploadDir = "public/uploads/programs/signatures";
    } else {
      uploadDir = "public/uploads/temp";
    }

    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

// Filter to accept only images
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("File must be a valid image"), false);
  }
};

// Upload configuration for programs
const programUpload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
}).fields([
  { name: "logoProgram", maxCount: 1 },
  { name: "coordinatorSignature", maxCount: 1 },
]);

// Middleware to handle program image uploads
const uploadProgramImages = (req, res, next) => {
  programUpload(req, res, function (err) {
    if (err instanceof multer.MulterError) {
      // A Multer error occurred when uploading
      return res.status(400).json({
        message: `File upload error: ${err.message}`,
      });
    } else if (err) {
      // An unknown error occurred
      return res.status(500).json({
        message: `Server error during file upload: ${err.message}`,
      });
    }
    // Everything went fine, proceed
    next();
  });
};

module.exports = {
  uploadProgramImages,
};
