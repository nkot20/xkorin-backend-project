const programSetupService = require("../services/ProgramSetupService");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");
const ImprintNotFoundError = require("../exceptions/imprints/ImprintNotFoundError");
const InvalidProgramDatesError = require("../exceptions/programs/InvalidProgramDatesError");
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const ProgramUpdateValidationFailedError = require("../exceptions/programs/ProgramUpdateValidationFailedError");
const ProgramUpdateUnauthorizedError = require("../exceptions/programs/ProgramUpdateUnauthorizedError");
const ProgramUpdateConflictError = require("../exceptions/programs/ProgramUpdateConflictError");
const ProgramSetupInvalidDatesError = require("../exceptions/programs/ProgramSetupInvalidDatesError");
const ProgramSetupMissingDataError = require("../exceptions/programs/ProgramSetupMissingDataError");
const ProgramSetupModificationFailedError = require("../exceptions/programs/ProgramSetupModificationFailedError");

/**
 * Controller for program setup
 * Handles requests for program creation and configuration
 */
class ProgramSetupController {
  /**
   * Handles creation of program general information (Step 1)
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async createGeneralInformation(req, res) {
    try {
      logger.info("Request received for creating program general information");

      // Process uploaded files
      const payload = { ...req.body };

      // Handle uploaded files if they exist
      if (req.files) {
        // Process logo file if uploaded
        if (req.files.logoProgram && req.files.logoProgram.length > 0) {
          const logoFile = req.files.logoProgram[0];
          // Store relative path to the logo file
          payload.logoProgram = `/${logoFile.path.replace(/\\/g, "/")}`;
        }

        // Process signature file if uploaded
        if (
          req.files.coordinatorSignature &&
          req.files.coordinatorSignature.length > 0
        ) {
          const signatureFile = req.files.coordinatorSignature[0];
          // Store relative path to the signature file
          payload.coordinatorSignature = `/${signatureFile.path.replace(
            /\\/g,
            "/"
          )}`;
        }
      }

      // Call service
      const program = await programSetupService.createGeneralInformation(
        payload
      );

      // Return response
      return res.status(201).json({
        status: true,
        message: "Program general information created successfully",
        data: program,
      });
    } catch (error) {
      logger.error(`Error creating general information: ${error.message}`);

      // Handle InvalidProgramDatesError specifically
      if (error instanceof InvalidProgramDatesError) {
        return res.status(400).json({
          status: false,
          message: error.getMessage(
            req.headers["accept-language"] === "fr" ? "fr" : "en"
          ),
        });
      }

      // Handle ImprintNotFoundError specifically
      if (error instanceof ImprintNotFoundError) {
        return res.status(404).json({
          status: false,
          message: "One or more selected imprints do not exist",
          error: error.getMessage(
            req.headers["accept-language"] === "fr" ? "fr" : "en"
          ),
        });
      }

      // Handle other CustomErrors
      if (error instanceof CustomError) {
        return res.status(error.status || 500).json({
          status: false,
          message: error.getMessage(
            req.headers["accept-language"] === "fr" ? "fr" : "en"
          ),
        });
      }

      // Default error handling
      return res.status(500).json({
        status: false,
        message: "An error occurred while creating program general information",
        error: error.message,
      });
    }
  }

  /**
   * Handles adding eligibility criteria to the program (Step 2)
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async addEligibilityCriteria(req, res) {
    try {
      const { programId } = req.params;
      logger.info(
        `Request received for adding eligibility criteria to program ${programId}`
      );

      // Call service
      const criteria = await programSetupService.addEligibilityCriteria(
        programId,
        req.body
      );

      // Return response
      return res.status(201).json({
        status: true,
        message: "Eligibility criteria added successfully",
        data: criteria,
      });
    } catch (error) {
      logger.error(`Error adding eligibility criteria: ${error.message}`);
      const status = error instanceof CustomError ? error.statusCode : 500;
      const message =
        error instanceof CustomError
          ? error.getMessage(
              req.headers["accept-language"] === "fr" ? "fr" : "en"
            )
          : "An error occurred while adding eligibility criteria";

      return res.status(status).json({
        status: false,
        message: message,
      });
    }
  }

  /**
   * Handles adding assessment criteria to the program (Step 3)
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async addAssessmentCriteria(req, res) {
    try {
      const { programId } = req.params;
      logger.info(
        `Request received for adding assessment criteria to program ${programId}`
      );

      // Call service
      const criteria = await programSetupService.addAssessmentCriteria(
        programId,
        req.body
      );

      // Return response
      return res.status(201).json({
        status: true,
        message: "Assessment criteria added successfully",
        data: criteria,
      });
    } catch (error) {
      logger.error(`Error adding assessment criteria: ${error.message}`);
      const status = error instanceof CustomError ? error.statusCode : 500;
      const message =
        error instanceof CustomError
          ? error.getMessage(
              req.headers["accept-language"] === "fr" ? "fr" : "en"
            )
          : "An error occurred while adding assessment criteria";

      return res.status(status).json({
        status: false,
        message: message,
      });
    }
  }

  /**
   * Handles setting up program phases and steps (Step 4)
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async setupProgramPhases(req, res) {
    try {
      const { programId } = req.params;
      logger.info(
        `Request received for setting up program phases ${programId}`
      );

      // Call service
      const phases = await programSetupService.setupProgramPhases(
        programId,
        req.body
      );

      // Return response
      return res.status(201).json({
        status: true,
        message: "Program phases configured successfully",
        data: phases,
      });
    } catch (error) {
      logger.error(`Error setting up program phases: ${error.message}`);
      const status = error instanceof CustomError ? error.statusCode : 500;
      const message =
        error instanceof CustomError
          ? error.getMessage(
              req.headers["accept-language"] === "fr" ? "fr" : "en"
            )
          : "An error occurred while setting up program phases";

      return res.status(status).json({
        status: false,
        message: message,
      });
    }
  }

  /**
   * Handles complete program setup in a single operation
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async setupCompleteProgram(req, res) {
    try {
      logger.info("Request received for complete program setup");

      // Process uploaded files for the general info section
      const payload = { ...req.body };

      if (req.files) {
        if (!payload.generalInfo) {
          payload.generalInfo = {};
        }

        // Process logo file if uploaded
        if (req.files.logoProgram && req.files.logoProgram.length > 0) {
          const logoFile = req.files.logoProgram[0];
          // Store relative path to the logo file
          payload.generalInfo.logoProgram = `/${logoFile.path.replace(
            /\\/g,
            "/"
          )}`;
        }

        // Process signature file if uploaded
        if (
          req.files.coordinatorSignature &&
          req.files.coordinatorSignature.length > 0
        ) {
          const signatureFile = req.files.coordinatorSignature[0];
          // Store relative path to the signature file
          payload.generalInfo.coordinatorSignature = `/${signatureFile.path.replace(
            /\\/g,
            "/"
          )}`;
        }
      }

      // Call service
      const result = await programSetupService.setupCompleteProgram(payload);

      // Return response
      return res.status(201).json({
        status: true,
        message: "Program configured successfully",
        data: result,
      });
    } catch (error) {
      logger.error(`Error during complete program setup: ${error.message}`);

      // Handle InvalidProgramDatesError specifically
      if (error instanceof InvalidProgramDatesError) {
        return res.status(400).json({
          status: false,
          message: error.getMessage(
            req.headers["accept-language"] === "fr" ? "fr" : "en"
          ),
        });
      }

      // Handle ImprintNotFoundError specifically
      if (error instanceof ImprintNotFoundError) {
        return res.status(404).json({
          status: false,
          message: "One or more selected imprints do not exist",
          error: error.getMessage(
            req.headers["accept-language"] === "fr" ? "fr" : "en"
          ),
        });
      }

      // Handle other CustomErrors
      if (error instanceof CustomError) {
        return res.status(error.status || 500).json({
          status: false,
          message: error.getMessage(
            req.headers["accept-language"] === "fr" ? "fr" : "en"
          ),
        });
      }

      // Default error handling
      return res.status(500).json({
        status: false,
        message: "An error occurred during complete program setup",
        error: error.message,
      });
    }
  }

  /**
   * Handles updating a complete program setup
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async updateCompleteProgram(req, res) {
    try {
      const { programId } = req.params;
      logger.info(`Request received for updating complete program setup ${programId}`);

      // Process uploaded files for the general info section
      const payload = { ...req.body };

      if (req.files) {
        if (!payload.generalInfo) {
          payload.generalInfo = {};
        }

        // Process logo file if uploaded
        if (req.files.logoProgram && req.files.logoProgram.length > 0) {
          const logoFile = req.files.logoProgram[0];
          // Store relative path to the logo file
          payload.generalInfo.logoProgram = `/${logoFile.path.replace(
            /\\/g,
            "/"
          )}`;
        }

        // Process signature file if uploaded
        if (
          req.files.coordinatorSignature &&
          req.files.coordinatorSignature.length > 0
        ) {
          const signatureFile = req.files.coordinatorSignature[0];
          // Store relative path to the signature file
          payload.generalInfo.coordinatorSignature = `/${signatureFile.path.replace(
            /\\/g,
            "/"
          )}`;
        }
      }

      // Call service
      const result = await programSetupService.updateCompleteProgram(programId, payload);

      // Return response
      return res.status(200).json({
        status: true,
        message: "Program updated successfully",
        data: result,
      });
    } catch (error) {
      logger.error(`Error updating complete program setup: ${error.message}`);

      // Handle specific program update errors
      if (error instanceof ProgramNotFoundError) {
        return res.status(404).json({
          status: false,
          message: error.getMessage(
            req.headers["accept-language"] === "fr" ? "fr" : "en"
          ),
        });
      }

      if (error instanceof ProgramUpdateValidationFailedError) {
        return res.status(400).json({
          status: false,
          message: error.getMessage(
            req.headers["accept-language"] === "fr" ? "fr" : "en"
          ),
        });
      }

      if (error instanceof ProgramUpdateUnauthorizedError) {
        return res.status(403).json({
          status: false,
          message: error.getMessage(
            req.headers["accept-language"] === "fr" ? "fr" : "en"
          ),
        });
      }

      if (error instanceof ProgramUpdateConflictError) {
        return res.status(409).json({
          status: false,
          message: error.getMessage(
            req.headers["accept-language"] === "fr" ? "fr" : "en"
          ),
        });
      }

      // Handle InvalidProgramDatesError and ProgramSetupInvalidDatesError
      if (error instanceof InvalidProgramDatesError || error instanceof ProgramSetupInvalidDatesError) {
        return res.status(400).json({
          status: false,
          message: error.getMessage(
            req.headers["accept-language"] === "fr" ? "fr" : "en"
          ),
        });
      }

      // Handle ImprintNotFoundError specifically
      if (error instanceof ImprintNotFoundError) {
        return res.status(404).json({
          status: false,
          message: "One or more selected imprints do not exist",
          error: error.getMessage(
            req.headers["accept-language"] === "fr" ? "fr" : "en"
          ),
        });
      }

      // Handle ProgramSetupMissingDataError
      if (error instanceof ProgramSetupMissingDataError) {
        return res.status(400).json({
          status: false,
          message: error.getMessage(
            req.headers["accept-language"] === "fr" ? "fr" : "en"
          ),
        });
      }

      // Handle ProgramSetupModificationFailedError
      if (error instanceof ProgramSetupModificationFailedError) {
        return res.status(500).json({
          status: false,
          message: error.getMessage(
            req.headers["accept-language"] === "fr" ? "fr" : "en"
          ),
        });
      }

      // Handle other CustomErrors
      if (error instanceof CustomError) {
        return res.status(error.status || 500).json({
          status: false,
          message: error.getMessage(
            req.headers["accept-language"] === "fr" ? "fr" : "en"
          ),
        });
      }

      // Default error handling
      return res.status(500).json({
        status: false,
        message: "An error occurred while updating the program",
        error: error.message,
      });
    }
  }
}

module.exports = new ProgramSetupController();
