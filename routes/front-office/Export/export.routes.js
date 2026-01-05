const express = require("express");
const router = express.Router();
const asyncHandler = require("../../../middlewares/asyncHandler");
const projectExportController = require("../../../controllers/project-export.controller");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

/**
 * @swagger
 * tags:
 *   name: Export
 *   description: Export projects and participants to PDF/CSV
 */

/**
 * @swagger
 * /export/project/{projectId}/pdf:
 *   get:
 *     summary: Export a single project to PDF
 *     description: |
 *       Generates a PDF document containing project information,
 *       team members, and their individual scores.
 *       The PDF includes:
 *       - Project details (title, description, sector, location, financing needs)
 *       - Group score (average of individual scores)
 *       - List of participants with their individual scores
 *       - Xkorin logo and watermark
 *       - Program logo (if programId is provided)
 *     tags: [Export]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: The project ID to export
 *       - in: query
 *         name: programId
 *         schema:
 *           type: string
 *         description: Optional program ID to include program info and logo
 *     responses:
 *       200:
 *         description: PDF file
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Project not found
 *       500:
 *         description: Export failed
 */
router.get(
  "/project/:projectId/pdf",
  authenticateKeycloak,
  asyncHandler(projectExportController.exportProjectToPDF)
);

/**
 * @swagger
 * /export/program/{programId}/projects/pdf:
 *   get:
 *     summary: Export all projects of a program to PDF
 *     description: |
 *       Generates a comprehensive PDF document containing all projects
 *       enrolled in a program with their participants and scores.
 *       The PDF includes:
 *       - Program header with name and category
 *       - Summary statistics (total projects, participants, average score)
 *       - Each project with its details and team members
 *       - Individual and group scores
 *       - Xkorin logo, program logo, and watermark
 *     tags: [Export]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *         description: The program ID
 *     responses:
 *       200:
 *         description: PDF file with all projects
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Program not found or no projects
 *       500:
 *         description: Export failed
 */
router.get(
  "/program/:programId/projects/pdf",
  authenticateKeycloak,
  asyncHandler(projectExportController.exportProgramProjectsToPDF)
);

/**
 * @swagger
 * /export/program/{programId}/projects/csv:
 *   get:
 *     summary: Export all projects of a program to CSV
 *     description: |
 *       Generates a CSV file containing all projects and participants
 *       with their scores. Useful for data analysis in Excel.
 *       Columns include:
 *       - Project info (title, sector, description, financing)
 *       - Group score and evaluation status
 *       - Participant info (name, email, role, individual score)
 *       Scores are retrieved from ProgramProject to reflect the average
 *       of individual evaluations.
 *     tags: [Export]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *         description: The program ID
 *     responses:
 *       200:
 *         description: CSV file with all projects and participants
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 *       404:
 *         description: Program not found or no projects
 *       500:
 *         description: Export failed
 */
router.get(
  "/program/:programId/projects/csv",
  authenticateKeycloak,
  asyncHandler(projectExportController.exportProgramProjectsToCSV)
);

/**
 * @swagger
 * /export/program/{programId}/projects/zip:
 *   get:
 *     summary: Export all projects of a program to ZIP (one PDF per project)
 *     description: |
 *       Generates a ZIP file containing individual PDF files for each project
 *       enrolled in a program. Each PDF contains:
 *       - Project details (title, description, sector, financing needs)
 *       - Group score (average of individual scores from ProgramProject)
 *       - List of participants with their individual scores
 *       - Xkorin logo and program logo (if available)
 *       The ZIP filename includes the program ID and timestamp.
 *       Each PDF is named: "project-[projectTitle]-[projectId].pdf"
 *       Scores are retrieved from ProgramProject.initialIndex to correctly
 *       reflect the average of individual evaluations.
 *     tags: [Export]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *         description: The program ID
 *     responses:
 *       200:
 *         description: ZIP file containing individual PDFs for each project
 *         content:
 *           application/zip:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Program not found or no projects
 *       500:
 *         description: Export failed
 */
router.get(
  "/program/:programId/projects/zip",
  authenticateKeycloak,
  asyncHandler(projectExportController.exportProgramProjectsToZip)
);

module.exports = router;
