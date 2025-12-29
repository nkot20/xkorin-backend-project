// Utiliser le service optimisé pour de meilleures performances
const BulkImportService = require("../services/BulkImportService.optimized");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const Program = require("../models/Program");

/**
 * BulkImportController
 * Handles bulk import of participants via CSV file upload
 */
class BulkImportController {
  /**
   * Import participants from file (CSV or XLSX)
   * POST /:programId/bulk-import
   *
   * @param {Object} req - Express request with file in req.file
   * @param {Object} res - Express response
   */
  async importFromCSV(req, res) {
    try {
      const { programId } = req.params;
      const { organizationId } = req.body;

      // Validate program ID
      if (!programId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_PROGRAM_ID",
          message: "Program ID is required",
        });
      }

      // Check if program exists
      const program = await Program.findById(programId);
      if (!program) {
        return res.status(404).json({
          success: false,
          code: "PROGRAM_NOT_FOUND",
          message: "Program not found",
        });
      }

      // Validate file upload
      if (!req.file) {
        return res.status(400).json({
          success: false,
          code: "MISSING_FILE",
          message: "No file provided",
        });
      }

      // Validate file type (CSV or XLSX)
      const allowedMimeTypes = [
        "text/csv",
        "application/csv",
        "text/plain",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
      ];

      const allowedExtensions = [".csv", ".xlsx", ".xls"];
      const fileExtension = req.file.originalname
        .toLowerCase()
        .slice(req.file.originalname.lastIndexOf("."));

      if (
        !allowedMimeTypes.includes(req.file.mimetype) &&
        !allowedExtensions.includes(fileExtension)
      ) {
        return res.status(400).json({
          success: false,
          code: "INVALID_FILE_TYPE",
          message: "File must be in CSV or Excel format (.xlsx)",
        });
      }

      logger.info(`Starting bulk import for program ${programId}`);
      logger.info(
        `File: ${req.file.originalname}, Size: ${req.file.size} bytes`
      );

      // Process the file (CSV or XLSX)
      const result = await BulkImportService.bulkImport(
        req.file.buffer,
        req.file.originalname,
        programId,
        organizationId
      );

      if (!result.success) {
        return res.status(400).json({
          success: false,
          code: "IMPORT_FAILED",
          message: "Import failed with errors",
          data: result,
        });
      }

      return res.status(200).json({
        success: true,
        message: `Import successful: ${result.groupsCreated} groups, ${result.usersCreated} users, ${result.projectsCreated} projects created`,
        data: result,
      });
    } catch (error) {
      logger.error(`Error in bulk import controller: ${error.message}`, {
        error: error.stack,
        errorName: error.name,
        errorCode: error.code,
      });
      console.error("BULK IMPORT ERROR:", error); // Detailed log in console

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        code: internalError.code,
        message: internalError.getMessage(req.lang),
      });
    }
  }

  /**
   * Get import template structure
   * GET /bulk-import/template
   *
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   */
  async getTemplate(req, res) {
    try {
      const template = BulkImportService.getTemplateStructure();

      return res.status(200).json({
        success: true,
        data: template,
      });
    } catch (error) {
      logger.error(`Error getting template: ${error.message}`);

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        code: internalError.code,
        message: internalError.getMessage(req.lang),
      });
    }
  }

  /**
   * Download CSV template file
   * GET /bulk-import/template/download
   *
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   */
  async downloadTemplate(req, res) {
    try {
      // Create CSV content with BOM for Excel compatibility
      const BOM = "\uFEFF";
      const headers = "Email;Nom;Prenom;Nom_Groupe;EstChef";
      const example1 = "exemple.email@domaine.com;Nom;Prenom;Groupe X;Oui";
      const example2 = "exemple.email2@domaine.com;Nom;Prenom;Groupe X;Non";
      const example3 = "exemple.email3@domaine.com;Nom;Prenom;Groupe Y;Oui";
      const example4 = "exemple.email4@domaine.com;Nom;Prenom;Groupe Y;Non";

      const csvContent =
        BOM + [headers, example1, example2, example3, example4].join("\n");

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        "attachment; filename=template_import_participants.csv"
      );

      return res.send(csvContent);
    } catch (error) {
      logger.error(`Error downloading template: ${error.message}`);

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        code: internalError.code,
        message: internalError.getMessage(req.lang),
      });
    }
  }

  /**
   * Validate file without importing (CSV or XLSX)
   * POST /bulk-import/validate
   *
   * @param {Object} req - Express request with file in req.file
   * @param {Object} res - Express response
   */
  async validateCSV(req, res) {
    try {
      // Validate file upload
      if (!req.file) {
        return res.status(400).json({
          success: false,
          code: "MISSING_FILE",
          message: "No file provided",
        });
      }

      // Parse and validate file (CSV or XLSX)
      const rows = await BulkImportService.parseFile(
        req.file.buffer,
        req.file.originalname
      );
      const validation = BulkImportService.validateCSVStructure(rows);

      // Group by project for preview
      const groups = BulkImportService.groupByProject(rows);
      const groupsSummary = Object.entries(groups).map(([name, group]) => ({
        name,
        membersCount: group.members.length,
        leader: group.leader ? group.leader.email : "Not defined",
        members: group.members.map((m) => ({
          email: m.email,
          name: `${m.prenom} ${m.nom}`.trim(),
          isLeader: m.isLeader,
        })),
      }));

      return res.status(200).json({
        success: validation.valid,
        data: {
          totalRows: rows.length,
          totalGroups: Object.keys(groups).length,
          isValid: validation.valid,
          errors: validation.errors,
          groups: groupsSummary,
        },
      });
    } catch (error) {
      logger.error(`Error validating CSV: ${error.message}`);

      return res.status(400).json({
        success: false,
        code: "VALIDATION_ERROR",
        message: `Validation error: ${error.message}`,
      });
    }
  }
}

module.exports = new BulkImportController();
