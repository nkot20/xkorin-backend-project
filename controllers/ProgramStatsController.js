const programStatsService = require("../services/ProgramStatsService");
const logger = require("../logger");

class ProgramStatsController {
  async getProgramStatistics(req, res) {
    try {
      const { programId } = req.params;

      const statistics = await programStatsService.getProgramStatistics(
        programId
      );

      res.json({
        success: true,
        data: statistics,
      });
    } catch (error) {
      logger.error(
        `Error in getProgramStatistics controller: ${error.message}`
      );

      const statusCode = error.statusCode || 500;
      const message = error.message || "Internal server error";

      res.status(statusCode).json({
        success: false,
        message: message,
        ...(error.details && { details: error.details }),
      });
    }
  }

  async getProgramDemographics(req, res) {
    try {
      const { programId } = req.params;

      const demographics = await programStatsService.getProgramDemographics(
        programId
      );

      res.json({
        success: true,
        data: demographics,
      });
    } catch (error) {
      logger.error(
        `Error in getProgramDemographics controller: ${error.message}`
      );

      const statusCode = error.statusCode || 500;
      const message = error.message || "Internal server error";

      res.status(statusCode).json({
        success: false,
        message: message,
        ...(error.details && { details: error.details }),
      });
    }
  }

  async getProgramGenderDistribution(req, res) {
    try {
      const { programId } = req.params;

      const genderDistribution =
        await programStatsService.getProgramGenderDistribution(programId);

      res.json({
        success: true,
        data: genderDistribution,
      });
    } catch (error) {
      logger.error(
        `Error in getProgramGenderDistribution controller: ${error.message}`
      );

      const statusCode = error.statusCode || 500;
      const message = error.message || "Internal server error";

      res.status(statusCode).json({
        success: false,
        message: message,
        ...(error.details && { details: error.details }),
      });
    }
  }

  async getProgramActivitySectorDistribution(req, res) {
    try {
      const { programId } = req.params;

      const activitySectorDistribution =
        await programStatsService.getProgramActivitySectorDistribution(
          programId
        );

      res.json({
        success: true,
        data: activitySectorDistribution,
      });
    } catch (error) {
      logger.error(
        `Error in getProgramActivitySectorDistribution controller: ${error.message}`
      );

      const statusCode = error.statusCode || 500;
      const message = error.message || "Internal server error";

      res.status(statusCode).json({
        success: false,
        message: message,
        ...(error.details && { details: error.details }),
      });
    }
  }

  async getProgramResourceStatistics(req, res) {
    try {
      const { programId } = req.params;

      const resourceStats =
        await programStatsService.getProgramResourceStatistics(programId);

      res.json({
        success: true,
        data: resourceStats,
      });
    } catch (error) {
      logger.error(
        `Error in getProgramResourceStatistics controller: ${error.message}`
      );

      const statusCode = error.statusCode || 500;
      const message = error.message || "Internal server error";

      res.status(statusCode).json({
        success: false,
        message: message,
        ...(error.details && { details: error.details }),
      });
    }
  }

  async getProgramGlobalScore(req, res) {
    try {
      const { programId } = req.params;

      const globalScore = await programStatsService.getProgramGlobalScore(
        programId
      );

      res.json({
        success: true,
        data: globalScore,
      });
    } catch (error) {
      logger.error(
        `Error in getProgramGlobalScore controller: ${error.message}`
      );

      const statusCode = error.statusCode || 500;
      const message = error.message || "Internal server error";

      res.status(statusCode).json({
        success: false,
        message: message,
        ...(error.details && { details: error.details }),
      });
    }
  }

  async getImprintScoresDistribution(req, res) {
    try {
      const { programId } = req.params;

      const imprintDistribution =
        await programStatsService.getImprintScoresDistribution(programId);

      res.json({
        success: true,
        data: imprintDistribution,
      });
    } catch (error) {
      logger.error(
        `Error in getImprintScoresDistribution controller: ${error.message}`
      );

      const statusCode = error.statusCode || 500;
      const message = error.message || "Internal server error";

      res.status(statusCode).json({
        success: false,
        message: message,
        ...(error.details && { details: error.details }),
      });
    }
  }

  async getProgramOrganizationDistribution(req, res) {
    try {
      const { programId } = req.params;

      const organizationDistribution =
        await programStatsService.getProgramOrganizationDistribution(programId);

      res.json({
        success: true,
        data: organizationDistribution,
      });
    } catch (error) {
      logger.error(
        `Error in getProgramOrganizationDistribution controller: ${error.message}`
      );

      const statusCode = error.statusCode || 500;
      const message = error.message || "Internal server error";

      res.status(statusCode).json({
        success: false,
        message: message,
        ...(error.details && { details: error.details }),
      });
    }
  }
}

module.exports = new ProgramStatsController();
