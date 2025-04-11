const candidaterService = require("../services/CandidaterService");
const { CandidaterSuccessResponse } = require("../exceptions/candidater");
const logger = require("../logger");
const { ERROR_CATALOG } = require("../utils/errorCatalog");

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

    // Gestion spécifique des erreurs selon le code
    if (error.code) {
      // Récupération des messages d'erreur appropriés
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
