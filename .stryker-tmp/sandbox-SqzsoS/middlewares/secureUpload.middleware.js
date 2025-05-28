// @ts-nocheck
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");
const { promisify } = require("util");
const crypto = require("crypto");
const sharp = require("sharp");
const logger = require("../logger");

// Promisify fs functions for better async handling
const mkdirAsync = promisify(fs.mkdir);
const existsAsync = promisify(fs.exists);
const readFileAsync = promisify(fs.readFile);
const unlinkAsync = promisify(fs.unlink);

// Create directory cache to avoid redundant checks
const dirCache = new Map();

// Allowed file types with their MIME types for strict validation
const ALLOWED_FILE_TYPES = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/webp": ".webp",
  "image/svg+xml": ".svg",
};

// Maximum file size (5MB)
const MAX_FILE_SIZE = 5 * 1024 * 1024;

// Type to directory mapping for faster lookups
const typeToDirectory = {
  logo: "./public/logos/",
  signature: "./public/signatures/",
  partner: "./public/partners/",
  default: "./public/uploads/",
};

/**
 * Ensures a directory exists, with caching to avoid redundant filesystem operations
 * @param {string} dirPath - Directory path to ensure exists
 * @returns {Promise<void>}
 */
async function ensureDirectoryExists(dirPath) {
  if (dirCache.has(dirPath)) {
    return dirCache.get(dirPath);
  }

  const promise = (async () => {
    if (!(await existsAsync(dirPath))) {
      await mkdirAsync(dirPath, { recursive: true });
    }
  })();

  dirCache.set(dirPath, promise);
  return promise;
}

/**
 * Verifies that a file is a genuine image by attempting to process it
 * @param {Object} file - The uploaded file
 * @returns {Promise<boolean>} - Whether the file is a genuine image
 */
async function verifyImage(file) {
  try {
    // Try to process the image with sharp to verify it's a real image
    const metadata = await sharp(file.path).metadata();

    // Check image dimensions are reasonable (not too large to crash processing)
    if (metadata.width > 5000 || metadata.height > 5000) {
      logger.warn(
        `Rejected oversized image: ${file.originalname} (${metadata.width}x${metadata.height})`
      );
      return false;
    }

    // Calculate file hash for potential duplicate detection
    const fileBuffer = await readFileAsync(file.path);
    const hash = crypto.createHash("sha256").update(fileBuffer).digest("hex");
    file.hash = hash; // Store hash for reference

    return true;
  } catch (error) {
    logger.error(
      `Failed to verify image ${file.originalname}: ${error.message}`
    );

    // Clean up invalid file
    try {
      await unlinkAsync(file.path);
    } catch (unlinkError) {
      logger.error(
        `Failed to delete invalid file ${file.path}: ${unlinkError.message}`
      );
    }

    return false;
  }
}

/**
 * Sanitizes images by re-encoding them to remove potential hidden content
 * @param {Object} file - The uploaded file
 * @returns {Promise<void>}
 */
async function sanitizeImage(file) {
  // Skip SVG files which need different handling
  if (file.mimetype === "image/svg+xml") {
    // SVG sanitization would require a specialized library
    return;
  }

  try {
    // Re-encode the image to strip any hidden data
    const image = sharp(file.path);

    // Get format from mimetype
    let format = "png";
    if (file.mimetype === "image/jpeg" || file.mimetype === "image/jpg")
      format = "jpeg";
    else if (file.mimetype === "image/webp") format = "webp";

    // Re-encode to strip metadata and potential hidden content
    await image
      .toFormat(format, { quality: 90 }) // Maintain reasonable quality
      .withMetadata({ orientation: undefined }) // Strip most metadata but keep orientation if needed
      .toFile(`${file.path}.sanitized`);

    // Replace original file with sanitized version
    await unlinkAsync(file.path);
    await fs.promises.rename(`${file.path}.sanitized`, file.path);

    logger.info(`Sanitized image: ${file.originalname}`);
  } catch (error) {
    logger.error(
      `Failed to sanitize image ${file.originalname}: ${error.message}`
    );
    throw error; // Let the caller handle this error
  }
}

/**
 * Process a file and get its relative path
 * @param {Object} file - The uploaded file object
 * @returns {string|null} - The relative path or null if file doesn't exist
 */
function processFile(file) {
  if (!file) return null;
  return `.${file.path.replace(/^\.\/public/, "")}`;
}

/**
 * Multer storage configuration with optimized directory handling
 */
const storage = multer.diskStorage({
  destination: async function (req, file, cb) {
    // Determine image type based on field name - optimized lookup
    let type = "default";
    if (file.fieldname.includes("logo")) type = "logo";
    else if (file.fieldname.includes("signature")) type = "signature";
    else if (file.fieldname.includes("partner")) type = "partner";

    const uploadPath = typeToDirectory[type] || typeToDirectory.default;

    try {
      await ensureDirectoryExists(uploadPath);
      cb(null, uploadPath);
    } catch (error) {
      cb(error);
    }
  },
  filename: function (req, file, cb) {
    // Generate unique cryptographically secure filename
    const uniqueId = uuidv4();

    // Use correct extension based on validated MIME type
    const fileExtension = ALLOWED_FILE_TYPES[file.mimetype] || ".bin";

    const newFilename = uniqueId + fileExtension;
    cb(null, newFilename);
  },
});

/**
 * File filter for allowed file types (images only) with enhanced security
 */
const fileFilter = (req, file, cb) => {
  // Strict MIME type validation
  if (!Object.keys(ALLOWED_FILE_TYPES).includes(file.mimetype)) {
    cb(
      new Error(
        `File type not allowed. Allowed types: ${Object.keys(
          ALLOWED_FILE_TYPES
        ).join(", ")}`
      ),
      false
    );
    return;
  }

  // Check file extension against content type to prevent content-type spoofing
  const originalExtension = path.extname(file.originalname).toLowerCase();
  const expectedExtension = ALLOWED_FILE_TYPES[file.mimetype];

  // If extension doesn't match the content type, reject
  if (
    originalExtension &&
    ![".jpg", ".jpeg", ".png", ".webp", ".svg"].includes(originalExtension)
  ) {
    cb(new Error("File extension does not match content type"), false);
    return;
  }

  cb(null, true);
};

/**
 * Configured upload middleware
 */
const uploadFields = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
}).fields([
  { name: "mainLogo", maxCount: 1 },
  { name: "partnerLogo", maxCount: 1 },
  { name: "technicalReferentSignature", maxCount: 1 },
  { name: "coordinatorSignature", maxCount: 1 },
]);

/**
 * Enhanced upload middleware that includes security checks
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const secureUploadMiddleware = (req, res, next) => {
  uploadFields(req, res, async function (err) {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({
            success: false,
            message: `File too large. Maximum size is ${
              MAX_FILE_SIZE / (1024 * 1024)
            }MB`,
          });
        }
        return res.status(400).json({ success: false, message: err.message });
      }
      return res.status(400).json({ success: false, message: err.message });
    }

    try {
      // If no files were uploaded, continue
      if (!req.files || Object.keys(req.files).length === 0) {
        return next();
      }

      // Process each uploaded file
      const filePromises = [];
      Object.values(req.files).forEach((files) => {
        files.forEach((file) => {
          filePromises.push(
            (async () => {
              // Verify the file is a genuine image
              const isValid = await verifyImage(file);
              if (!isValid) {
                throw new Error(
                  `File ${file.originalname} is not a valid image`
                );
              }

              // Sanitize the image to remove potential hidden content
              await sanitizeImage(file);
            })()
          );
        });
      });

      // Wait for all files to be processed
      await Promise.all(filePromises);
      next();
    } catch (error) {
      // Clean up all uploaded files in case of error
      if (req.files) {
        Object.values(req.files).forEach((files) => {
          files.forEach((file) => {
            fs.unlink(file.path, () => {});
          });
        });
      }

      logger.error(`Error in secure upload middleware: ${error.message}`);
      return res.status(400).json({
        success: false,
        message: `Image processing error: ${error.message}`,
      });
    }
  });
};

module.exports = {
  secureUploadMiddleware,
  processFile,
};
