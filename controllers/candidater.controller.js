const candidaterService = require("../services/CandidaterService");
const { CandidaterSuccessResponse } = require("../exceptions/candidater");
const logger = require("../logger");
const { ERROR_CATALOG } = require("../utils/errorCatalog");
const ProgramProjectStepService = require("../services/ProgramProjectStepService");

/**
 * Apply to a program
 *
 * This controller allows a user to apply to a program by delegating to the candidater service
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 * @returns {Object} - Response with application status
 */
const candidaterController = async (req, res) => {
  try {
    const { programId, usagerId } = req.params;
    const { projectId, formData } = req.body;

    // Call the service to handle the application
    const result = await candidaterService.applyToProgram(
      programId,
      usagerId,
      projectId,
      formData
    );

    // Update step status for candidature submission
    try {
      if (result.programProject && result.programProject._id) {
        await ProgramProjectStepService.updateStepStatus(
          result.programProject._id,
          "CANDIDATURE_SUBMITTED",
          {
            candidatureData: formData,
            submittedBy: usagerId,
            submittedAt: new Date(),
          }
        );
        logger.info(
          `Updated step status for candidature submission: ${result.programProject._id}`
        );
      }
    } catch (stepError) {
      logger.error(
        `Error updating step status for candidature: ${stepError.message}`
      );
      // Don't fail the entire process if step update fails
    }

    // Return success response
    const successResponse = new CandidaterSuccessResponse(result);
    return res.status(successResponse.status).json({
      success: successResponse.success,
      code: successResponse.code,
      message: successResponse.getMessage(),
      data: successResponse.data,
    });
  } catch (error) {
    logger.error(`Error in candidaterController: ${error.message}`, { error });

    if (error.code) {
      return res.status(error.status).json({
        success: false,
        code: error.code,
        message: error.getMessage(),
        errors: error.validationErrors ? error.validationErrors : undefined,
      });
    }

    // Handle unexpected errors
    return res.status(500).json({
      success: false,
      code: ERROR_CATALOG.CANDIDATER_CREATION_FAILED.code,
      message: "Une erreur s'est produite lors du traitement de la candidature",
      error: error.message,
    });
  }
};

module.exports = candidaterController;
