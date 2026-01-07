const express = require("express");
const router = express.Router();
const multer = require("multer");
const BulkImportController = require("../../../controllers/bulkImport.controller");
const asyncHandler = require("../../../middlewares/asyncHandler");

// Configure multer for memory storage (CSV and Excel files are small)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max file size
  },
  fileFilter: (req, file, cb) => {
    // Accept CSV and XLSX files
    const allowedMimeTypes = [
      "text/csv",
      "application/csv",
      "text/plain",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
    ];

    const allowedExtensions = [".csv", ".xlsx", ".xls"];
    const hasValidMimeType = allowedMimeTypes.includes(file.mimetype);
    const hasValidExtension = allowedExtensions.some((ext) =>
      file.originalname.toLowerCase().endsWith(ext)
    );

    if (hasValidMimeType || hasValidExtension) {
      cb(null, true);
    } else {
      cb(new Error("Only CSV and Excel (.xlsx) files are accepted"), false);
    }
  },
});

/**
 * @swagger
 * tags:
 *   name: BulkImport
 *   description: Bulk import of participants via CSV or Excel file
 */

/**
 * @swagger
 * /bulk-import/template:
 *   get:
 *     summary: Get CSV template structure
 *     tags: [BulkImport]
 *     responses:
 *       200:
 *         description: CSV template structure
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     columns:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           name:
 *                             type: string
 *                           required:
 *                             type: boolean
 *                           description:
 *                             type: string
 *                     example:
 *                       type: array
 */
router.get("/template", asyncHandler(BulkImportController.getTemplate));

/**
 * @swagger
 * /bulk-import/template/download:
 *   get:
 *     summary: Download CSV template file
 *     tags: [BulkImport]
 *     responses:
 *       200:
 *         description: CSV template file
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 *               format: binary
 */
router.get(
  "/template/download",
  asyncHandler(BulkImportController.downloadTemplate)
);

/**
 * @swagger
 * /bulk-import/user/{userId}/programs:
 *   get:
 *     summary: Get all programs for a user imported via CSV
 *     description: |
 *       Retrieves all programs where the user was imported via bulk CSV upload,
 *       including program details, participant status, and current program steps.
 *     tags: [BulkImport]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     responses:
 *       200:
 *         description: Programs retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     userId:
 *                       type: string
 *                     email:
 *                       type: string
 *                     totalPrograms:
 *                       type: number
 *                     programs:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           program:
 *                             type: object
 *                             properties:
 *                               _id:
 *                                 type: string
 *                               name:
 *                                 type: string
 *                               acronym:
 *                                 type: string
 *                               category:
 *                                 type: string
 *                               description:
 *                                 type: string
 *                               status:
 *                                 type: string
 *                               startDate:
 *                                 type: string
 *                                 format: date-time
 *                               endDate:
 *                                 type: string
 *                                 format: date-time
 *                               logoProgram:
 *                                 type: string
 *                               code:
 *                                 type: string
 *                           participant:
 *                             type: object
 *                             properties:
 *                               _id:
 *                                 type: string
 *                               email:
 *                                 type: string
 *                               status:
 *                                 type: string
 *                               invitationSentAt:
 *                                 type: string
 *                                 format: date-time
 *                               registeredAt:
 *                                 type: string
 *                                 format: date-time
 *                               preselectedAt:
 *                                 type: string
 *                                 format: date-time
 *                               code:
 *                                 type: string
 *                           programSteps:
 *                             type: array
 *                             items:
 *                               type: object
 *                               properties:
 *                                 _id:
 *                                   type: string
 *                                 step:
 *                                   type: object
 *                                 statut:
 *                                   type: string
 *                                   enum: [pending, in progress, completed, cancelled]
 *                                 startDate:
 *                                   type: string
 *                                   format: date-time
 *                                 endDate:
 *                                   type: string
 *                                   format: date-time
 *                                 durationInDays:
 *                                   type: number
 *                           currentStep:
 *                             type: object
 *                             description: The current active step (in progress or pending)
 *       400:
 *         description: Missing or invalid user ID
 *       500:
 *         description: Internal server error
 */
router.get(
  "/user/:userId/programs",
  asyncHandler(BulkImportController.getUserPrograms)
);

/**
 * @swagger
 * /bulk-import/validate:
 *   post:
 *     summary: Validate a file without importing
 *     description: |
 *       Validates the file structure and returns a preview of the groups that would be created.
 *       Useful for previewing before import.
 *     tags: [BulkImport]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: CSV or Excel file to validate
 *     responses:
 *       200:
 *         description: Validation result
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalRows:
 *                       type: number
 *                     totalGroups:
 *                       type: number
 *                     isValid:
 *                       type: boolean
 *                     errors:
 *                       type: array
 *                       items:
 *                         type: string
 *                     groups:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           name:
 *                             type: string
 *                           membersCount:
 *                             type: number
 *                           leader:
 *                             type: string
 *                           members:
 *                             type: array
 *       400:
 *         description: Validation error
 */
router.post(
  "/validate",
  (req, res, next) => {
    upload.single("file")(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        // Multer-specific errors
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({
            success: false,
            code: "FILE_TOO_LARGE",
            message: "File is too large (max 5MB)",
          });
        }
        return res.status(400).json({
          success: false,
          code: "UPLOAD_ERROR",
          message: `Upload error: ${err.message}`,
        });
      } else if (err) {
        // Custom errors from fileFilter
        return res.status(400).json({
          success: false,
          code: "INVALID_FILE",
          message: err.message,
        });
      }
      next();
    });
  },
  asyncHandler(BulkImportController.validateCSV)
);

/**
 * @swagger
 * /bulk-import/{programId}:
 *   post:
 *     summary: Import participants from a CSV or Excel file
 *     description: |
 *       Bulk imports participants for a program.
 *       The file must contain the following columns:
 *       - Email (required): User email
 *       - Nom: Last name
 *       - Prenom: First name
 *       - Nom_Groupe (required): Group/project name
 *       - EstChef (required): "Oui" or "Non" - indicates if the user is the project leader
 *
 *       The process performs:
 *       1. User account creation (with Keycloak)
 *       2. Organization creation per group
 *       3. Project creation with default information
 *       4. CorporateProject link creation
 *       5. Participant creation with "preselected" status
 *       6. ProgramProject creation and transition to preselection step
 *       7. Invitation email sending
 *     tags: [BulkImport]
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *         description: Program ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: CSV or Excel file to import
 *               organizationId:
 *                 type: string
 *                 description: Program provider organization ID (optional)
 *     responses:
 *       200:
 *         description: Import successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalProcessed:
 *                       type: number
 *                     groupsCreated:
 *                       type: number
 *                     usersCreated:
 *                       type: number
 *                     projectsCreated:
 *                       type: number
 *                     participantsCreated:
 *                       type: number
 *                     errors:
 *                       type: array
 *                       items:
 *                         type: string
 *                     details:
 *                       type: array
 *                       items:
 *                         type: object
 *       400:
 *         description: Validation error or invalid file
 *       404:
 *         description: Program not found
 */
router.post(
  "/:programId",
  (req, res, next) => {
    upload.single("file")(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        // Multer-specific errors
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({
            success: false,
            code: "FILE_TOO_LARGE",
            message: "File is too large (max 5MB)",
          });
        }
        return res.status(400).json({
          success: false,
          code: "UPLOAD_ERROR",
          message: `Upload error: ${err.message}`,
        });
      } else if (err) {
        // Custom errors from fileFilter
        return res.status(400).json({
          success: false,
          code: "INVALID_FILE",
          message: err.message,
        });
      }
      next();
    });
  },
  asyncHandler(BulkImportController.importFromCSV)
);

module.exports = router;
