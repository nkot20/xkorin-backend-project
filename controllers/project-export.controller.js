const logger = require("../logger");
const projectExportService = require("../services/ProjectExportService");

/**
 * ProjectExportController
 * Handles HTTP requests for project export functionality
 */
class ProjectExportController {
  /**
   * Export a single project to PDF
   * GET /export/project/:projectId/pdf
   */
  async exportProjectToPDF(req, res) {
    try {
      const { projectId } = req.params;
      const { programId } = req.query;

      logger.info(`Export request for project: ${projectId}`);

      const pdfBuffer = await projectExportService.exportProjectToPDF(
        projectId,
        programId
      );

      // Set response headers for PDF download
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="export-project-${projectId}-${Date.now()}.pdf"`
      );
      res.setHeader("Content-Length", pdfBuffer.length);

      return res.send(pdfBuffer);
    } catch (error) {
      logger.error(`Error in exportProjectToPDF: ${error.message}`);
      return res.status(500).json({
        success: false,
        code: "EXPORT_FAILED",
        message: error.message,
      });
    }
  }

  /**
   * Export all projects of a program to PDF
   * GET /export/program/:programId/projects/pdf
   */
  async exportProgramProjectsToPDF(req, res) {
    try {
      const { programId } = req.params;

      logger.info(`Export request for all projects of program: ${programId}`);

      const pdfBuffer = await projectExportService.exportProgramProjectsToPDF(
        programId
      );

      // Set response headers for PDF download
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="export-program-${programId}-projects-${Date.now()}.pdf"`
      );
      res.setHeader("Content-Length", pdfBuffer.length);

      return res.send(pdfBuffer);
    } catch (error) {
      logger.error(`Error in exportProgramProjectsToPDF: ${error.message}`);
      return res.status(500).json({
        success: false,
        code: "EXPORT_FAILED",
        message: error.message,
      });
    }
  }

  /**
   * Export all projects of a program to CSV
   * GET /export/program/:programId/projects/csv
   */
  async exportProgramProjectsToCSV(req, res) {
    try {
      const { programId } = req.params;

      logger.info(
        `CSV Export request for all projects of program: ${programId}`
      );

      const csvContent = await projectExportService.exportProgramProjectsToCSV(
        programId
      );

      // Set response headers for CSV download
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="export-program-${programId}-projects-${Date.now()}.csv"`
      );
      // Add BOM for Excel compatibility
      const csvWithBOM = "\uFEFF" + csvContent;

      return res.send(csvWithBOM);
    } catch (error) {
      logger.error(`Error in exportProgramProjectsToCSV: ${error.message}`);
      return res.status(500).json({
        success: false,
        code: "EXPORT_FAILED",
        message: error.message,
      });
    }
  }

  /**
   * Export all projects of a program to ZIP (one PDF per project)
   * GET /export/program/:programId/projects/zip
   */
  async exportProgramProjectsToZip(req, res) {
    try {
      const { programId } = req.params;

      logger.info(
        `ZIP Export request for all projects of program: ${programId}`
      );

      const zipBuffer = await projectExportService.exportProgramProjectsToZip(
        programId
      );

      // Set response headers for ZIP download
      res.setHeader("Content-Type", "application/zip");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="export-program-${programId}-projects-${Date.now()}.zip"`
      );
      res.setHeader("Content-Length", zipBuffer.length);

      return res.send(zipBuffer);
    } catch (error) {
      logger.error(`Error in exportProgramProjectsToZip: ${error.message}`);
      return res.status(500).json({
        success: false,
        code: "EXPORT_FAILED",
        message: error.message,
      });
    }
  }
}

module.exports = new ProjectExportController();
