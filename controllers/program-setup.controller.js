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
  constructor() {
    this.getConditionsByFieldType = this.getConditionsByFieldType.bind(this);
    this.getAllFieldTypesAndConditions =
      this.getAllFieldTypesAndConditions.bind(this);
  }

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
      logger.info(
        `Request received for updating complete program setup ${programId}`
      );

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
      const result = await programSetupService.updateCompleteProgram(
        programId,
        payload
      );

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
      if (
        error instanceof InvalidProgramDatesError ||
        error instanceof ProgramSetupInvalidDatesError
      ) {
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

  /**
   * Handles creation of a new program with simplified structure (without PhaseProgram)
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async createNewProgram(req, res) {
    try {
      logger.info(
        "Request received for creating new program with simplified structure"
      );

      // Process uploaded files
      const payload = { ...req.body };

      // Handle uploaded files if they exist
      if (req.files) {
        // Process logo file if uploaded
        if (req.files.logoProgram && req.files.logoProgram.length > 0) {
          const logoFile = req.files.logoProgram[0];
          // Store relative path to the logo file
          payload.generalInformation.logoUrl = `/${logoFile.path.replace(
            /\\/g,
            "/"
          )}`;
        }
      }

      // Extract user info from request (assuming user is in req.user from auth middleware)
      const creatorUser = req.user || null;
      const organizationId = req.body.organizationId || null; // Should be passed in request

      // Call service to create the new program
      const program = await programSetupService.createNewProgram(
        payload,
        creatorUser,
        organizationId
      );

      // Return response
      return res.status(201).json({
        status: true,
        message: "Program created successfully",
        data: program,
      });
    } catch (error) {
      logger.error(`Error creating new program: ${error.message}`);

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
        message: "An error occurred while creating the program",
        error: error.message,
      });
    }
  }

  /**
   * Add stakeholders to a program (Step 2)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async addProgramStakeholders(req, res) {
    try {
      logger.info("Request received for adding program stakeholders");

      const { programId } = req.params;
      const { program_In_Actors } = req.body;
      const creatorUser = req.user;
      const organizationId =
        req.body.organizationId || req.user?.organizationId;

      const result = await programSetupService.addProgramStakeholders(
        programId,
        program_In_Actors,
        creatorUser,
        organizationId
      );

      return res.status(200).json({
        status: true,
        message: "Program stakeholders added successfully",
        data: result,
      });
    } catch (error) {
      logger.error(`Error adding program stakeholders: ${error.message}`);

      if (error instanceof CustomError) {
        return res.status(error.statusCode).json({
          status: false,
          message: error.message,
          error: error.message,
        });
      }

      return res.status(500).json({
        status: false,
        message: "An error occurred while adding program stakeholders",
        error: error.message,
      });
    }
  }

  /**
   * Setup program planning with steps (Step 5)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async setupProgramPlanning(req, res) {
    try {
      logger.info("Request received for setting up program planning");

      const { programId } = req.params;
      const { planning, programSteps } = req.body;

      const result = await programSetupService.setupProgramPlanning(
        programId,
        planning,
        programSteps
      );

      return res.status(200).json({
        status: true,
        message: "Program planning setup successfully",
        data: result,
      });
    } catch (error) {
      logger.error(`Error setting up program planning: ${error.message}`);

      if (error instanceof CustomError) {
        return res.status(error.statusCode).json({
          status: false,
          message: error.message,
          error: error.message,
        });
      }

      return res.status(500).json({
        status: false,
        message: "An error occurred while setting up program planning",
        error: error.message,
      });
    }
  }

  /**
   * Get available standard fields for eligibility criteria
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getStandardFields(req, res) {
    try {
      logger.info("Request received for getting standard fields");

      const standardFields = await programSetupService.getStandardFields();

      return res.status(200).json({
        status: true,
        message: "Standard fields retrieved successfully",
        data: standardFields,
      });
    } catch (error) {
      logger.error(`Error getting standard fields: ${error.message}`);

      return res.status(500).json({
        status: false,
        message: "An error occurred while getting standard fields",
        error: error.message,
      });
    }
  }

  /**
   * Create a complete program with all steps in one operation
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  // async createCompleteProgram(req, res) {
  //   try {
  //     logger.info("Request received for creating complete program");

  //     // Process logo upload
  //     let logoProgram = null;
  //     if (req.files && req.files.logoProgram) {
  //       const logoFile = Array.isArray(req.files.logoProgram)
  //         ? req.files.logoProgram[0]
  //         : req.files.logoProgram;
  //       // Store relative path to the logo file
  //       logoProgram = `/${logoFile.path.replace(/\\/g, "/")}`;
  //       logger.info(`Logo uploaded: ${logoProgram}`);
  //     }

  //     // Process coordinator signature upload
  //     let coordinatorSignature = null;
  //     if (req.files && req.files.coordinatorSignature) {
  //       const signatureFile = Array.isArray(req.files.coordinatorSignature)
  //         ? req.files.coordinatorSignature[0]
  //         : req.files.coordinatorSignature;
  //       // Store relative path to the signature file
  //       coordinatorSignature = `/${signatureFile.path.replace(/\\/g, "/")}`;
  //       logger.info(`Coordinator signature uploaded: ${coordinatorSignature}`);
  //     }

  //     // Add logo and signature to generalInformation if they exist
  //     const payload = { ...req.body };
  //     if (logoProgram && payload.generalInformation) {
  //       payload.generalInformation.logoProgram = logoProgram;
  //     }
  //     if (coordinatorSignature && payload.generalInformation) {
  //       payload.generalInformation.coordinatorSignature = coordinatorSignature;
  //     }
  //     // Also add at root level for backward compatibility
  //     payload.logoProgram = logoProgram;
  //     payload.coordinatorSignature = coordinatorSignature;
  //     const creatorUser = req.user;
  //     const organizationId =
  //       req.body.organizationId || req.user?.organizationId;

  //     const result = await programSetupService.createCompleteProgram(
  //       payload,
  //       creatorUser,
  //       organizationId
  //     );

  //     return res.status(201).json({
  //       status: true,
  //       message: "Complete program created successfully",
  //       data: result,
  //     });
  //   } catch (error) {
  //     logger.error(`Error creating complete program: ${error.message}`);

  //     if (error instanceof CustomError) {
  //       return res.status(error.statusCode || 500).json({
  //         status: false,
  //         message: error.message,
  //         error: error.message,
  //       });
  //     }

  //     return res.status(500).json({
  //       status: false,
  //       message: "An error occurred while creating the complete program",
  //       error: error.message,
  //     });
  //   }
  // }

  /**
   * Get available currencies
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getCurrencies(req, res) {
    try {
      logger.info("Request received for getting currencies");

      const currencies = await programSetupService.getCurrencies();

      return res.status(200).json({
        status: true,
        message: "Currencies retrieved successfully",
        data: currencies,
        total: currencies.length,
      });
    } catch (error) {
      logger.error(`Error getting currencies: ${error.message}`);

      return res.status(500).json({
        status: false,
        message: "An error occurred while getting currencies",
        error: error.message,
      });
    }
  }

  /**
   * Get specific currency by ISO code
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getCurrencyByCode(req, res) {
    try {
      logger.info(
        `Request received for getting currency: ${req.params.currencyCode}`
      );

      const { currencyCode } = req.params;

      if (!currencyCode) {
        return res.status(400).json({
          status: false,
          message: "Currency code is required",
        });
      }

      const currency = await programSetupService.validateCurrency(currencyCode);

      return res.status(200).json({
        status: true,
        message: "Currency retrieved successfully",
        data: currency,
      });
    } catch (error) {
      logger.error("Error in getCurrencyByCode:", error);

      if (error.message.includes("not found")) {
        return res.status(404).json({
          status: false,
          message: error.message,
        });
      }

      return res.status(500).json({
        status: false,
        message: "An error occurred while getting currency",
        error: error.message,
      });
    }
  }

  // ===== NEW STEP-BY-STEP PROGRAM CREATION METHODS =====

  /**
   * Step 1: Creates program general information
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async createProgramStep1(req, res) {
    try {
      logger.info(
        "Request received for Step 1: Creating program general information"
      );

      // Process uploaded files
      const payload = { ...req.body };

      // Handle uploaded files if they exist
      if (req.files) {
        // Process logo file if uploaded
        if (req.files.logoProgram && req.files.logoProgram.length > 0) {
          const logoFile = req.files.logoProgram[0];
          payload.logoProgram = `/${logoFile.path.replace(/\\/g, "/")}`;
        }
      }

      // Get user information for creator
      const creatorUser = req.user;

      // Call service to create Step 1
      const program = await programSetupService.createProgramStep1(
        payload,
        creatorUser
      );

      return res.status(201).json({
        status: true,
        message: "Program Step 1 - General information created successfully",
        data: {
          program,
          nextStep: 2,
          completedSteps: [1],
          totalSteps: 5,
        },
      });
    } catch (error) {
      logger.error("Error in createProgramStep1:", error);

      if (error instanceof CustomError) {
        return res.status(error.statusCode).json({
          status: false,
          message: error.message,
          errors: error.errors || [],
        });
      }

      return res.status(500).json({
        status: false,
        message: "Internal server error during program Step 1 creation",
        error: error.message,
      });
    }
  }

  /**
   * Step 2: Adds stakeholders to the program using Prog_Int_Actors
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async addProgramStep2Stakeholders(req, res) {
    try {
      logger.info("Request received for Step 2: Adding program stakeholders");

      const { programId } = req.params;
      const { stakeholders } = req.body;
      const creatorUser = req.user;

      // Call service to add stakeholders
      const result = await programSetupService.addProgramStep2Stakeholders(
        programId,
        stakeholders,
        creatorUser
      );

      return res.status(200).json({
        status: true,
        message: "Program Step 2 - Stakeholders added successfully",
        data: {
          ...result,
          nextStep: 3,
          completedSteps: [1, 2],
          totalSteps: 5,
        },
      });
    } catch (error) {
      logger.error("Error in addProgramStep2Stakeholders:", error);

      if (error instanceof CustomError) {
        return res.status(error.statusCode).json({
          status: false,
          message: error.message,
          errors: error.errors || [],
        });
      }

      return res.status(500).json({
        status: false,
        message: "Internal server error during program Step 2 - Stakeholders",
        error: error.message,
      });
    }
  }

  /**
   * Step 3: Sets eligibility criteria for the program
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async setProgramStep3Eligibility(req, res) {
    try {
      logger.info(
        "Request received for Step 3: Setting program eligibility criteria"
      );

      const { programId } = req.params;
      const eligibilityData = req.body;

      // Call service to set eligibility
      const result = await programSetupService.setProgramStep3Eligibility(
        programId,
        eligibilityData
      );

      return res.status(200).json({
        status: true,
        message: "Program Step 3 - Eligibility criteria set successfully",
        data: {
          ...result,
          nextStep: 4,
          completedSteps: [1, 2, 3],
          totalSteps: 5,
        },
      });
    } catch (error) {
      logger.error("Error in setProgramStep3Eligibility:", error);

      if (error instanceof CustomError) {
        return res.status(error.statusCode).json({
          status: false,
          message: error.message,
          errors: error.errors || [],
        });
      }

      return res.status(500).json({
        status: false,
        message: "Internal server error during program Step 3 - Eligibility",
        error: error.message,
      });
    }
  }

  /**
   * Step 4: Sets evaluation criteria for the program
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async setProgramStep4Evaluation(req, res) {
    try {
      logger.info(
        "Request received for Step 4: Setting program evaluation criteria"
      );

      const { programId } = req.params;
      const evaluationData = req.body;

      // Call service to set evaluation criteria
      const result = await programSetupService.setProgramStep4Evaluation(
        programId,
        evaluationData
      );

      return res.status(200).json({
        status: true,
        message: "Program Step 4 - Evaluation criteria set successfully",
        data: {
          ...result,
          nextStep: 5,
          completedSteps: [1, 2, 3, 4],
          totalSteps: 5,
        },
      });
    } catch (error) {
      logger.error("Error in setProgramStep4Evaluation:", error);

      if (error instanceof CustomError) {
        return res.status(error.statusCode).json({
          status: false,
          message: error.message,
          errors: error.errors || [],
        });
      }

      return res.status(500).json({
        status: false,
        message: "Internal server error during program Step 4 - Evaluation",
        error: error.message,
      });
    }
  }

  /**
   * Step 5: Sets program planning and program steps
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async setProgramStep5Planning(req, res) {
    try {
      logger.info("Request received for Step 5: Setting program planning");

      const { programId } = req.params;
      const planningData = req.body;

      // Call service to set planning
      const result = await programSetupService.setProgramStep5Planning(
        programId,
        planningData
      );

      return res.status(200).json({
        status: true,
        message:
          "Program Step 5 - Planning set successfully. Program creation completed!",
        data: {
          ...result,
          nextStep: null,
          completedSteps: [1, 2, 3, 4, 5],
          totalSteps: 5,
          programCompleted: true,
        },
      });
    } catch (error) {
      logger.error("Error in setProgramStep5Planning:", error);

      if (error instanceof CustomError) {
        return res.status(error.statusCode).json({
          status: false,
          message: error.message,
          errors: error.errors || [],
        });
      }

      return res.status(500).json({
        status: false,
        message: "Internal server error during program Step 5 - Planning",
        error: error.message,
      });
    }
  }

  /**
   * Get the current status/progress of program creation
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async getProgramCreationStatus(req, res) {
    try {
      logger.info("Request received for getting program creation status");

      const { programId } = req.params;

      // Call service to get status
      const status = await programSetupService.getProgramCreationStatus(
        programId
      );

      return res.status(200).json({
        status: true,
        message: "Program creation status retrieved successfully",
        data: status,
      });
    } catch (error) {
      logger.error("Error in getProgramCreationStatus:", error);

      if (error instanceof CustomError) {
        return res.status(error.statusCode).json({
          status: false,
          message: error.message,
          errors: error.errors || [],
        });
      }

      return res.status(500).json({
        status: false,
        message: "Internal server error during status retrieval",
        error: error.message,
      });
    }
  }

  // ===== UPDATE METHODS FOR EACH STEP =====

  /**
   * Update Step 1: General information
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async updateProgramStep1(req, res) {
    try {
      logger.info("Request received for updating Step 1: General information");

      const { programId } = req.params;
      const payload = { ...req.body };

      // Handle uploaded files if they exist
      if (req.files) {
        if (req.files.logoProgram && req.files.logoProgram.length > 0) {
          const logoFile = req.files.logoProgram[0];
          payload.logoProgram = `/${logoFile.path.replace(/\\/g, "/")}`;
        }
      }

      // Call service to update Step 1
      const result = await programSetupService.updateProgramStep1(
        programId,
        payload
      );

      return res.status(200).json({
        status: true,
        message: "Program Step 1 - General information updated successfully",
        data: result,
      });
    } catch (error) {
      logger.error("Error in updateProgramStep1:", error);

      if (error instanceof CustomError) {
        return res.status(error.statusCode).json({
          status: false,
          message: error.message,
          errors: error.errors || [],
        });
      }

      return res.status(500).json({
        status: false,
        message: "Internal server error during program Step 1 update",
        error: error.message,
      });
    }
  }

  /**
   * Update Step 2: Stakeholders
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async updateProgramStep2Stakeholders(req, res) {
    try {
      logger.info("Request received for updating Step 2: Stakeholders");

      const { programId } = req.params;
      const { stakeholders } = req.body;
      const creatorUser = req.user;

      // Call service to update stakeholders
      const result = await programSetupService.updateProgramStep2Stakeholders(
        programId,
        stakeholders,
        creatorUser
      );

      return res.status(200).json({
        status: true,
        message: "Program Step 2 - Stakeholders updated successfully",
        data: result,
      });
    } catch (error) {
      logger.error("Error in updateProgramStep2Stakeholders:", error);

      if (error instanceof CustomError) {
        return res.status(error.statusCode).json({
          status: false,
          message: error.message,
          errors: error.errors || [],
        });
      }

      return res.status(500).json({
        status: false,
        message: "Internal server error during program Step 2 update",
        error: error.message,
      });
    }
  }

  /**
   * Update Step 3: Eligibility criteria
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async updateProgramStep3Eligibility(req, res) {
    try {
      logger.info("Request received for updating Step 3: Eligibility criteria");

      const { programId } = req.params;
      const eligibilityData = req.body;

      // Call service to update eligibility
      const result = await programSetupService.updateProgramStep3Eligibility(
        programId,
        eligibilityData
      );

      return res.status(200).json({
        status: true,
        message: "Program Step 3 - Eligibility criteria updated successfully",
        data: result,
      });
    } catch (error) {
      logger.error("Error in updateProgramStep3Eligibility:", error);

      if (error instanceof CustomError) {
        return res.status(error.statusCode).json({
          status: false,
          message: error.message,
          errors: error.errors || [],
        });
      }

      return res.status(500).json({
        status: false,
        message: "Internal server error during program Step 3 update",
        error: error.message,
      });
    }
  }

  /**
   * Update Step 4: Evaluation criteria
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async updateProgramStep4Evaluation(req, res) {
    try {
      logger.info("Request received for updating Step 4: Evaluation criteria");

      const { programId } = req.params;
      const evaluationData = req.body;

      // Call service to update evaluation criteria
      const result = await programSetupService.updateProgramStep4Evaluation(
        programId,
        evaluationData
      );

      return res.status(200).json({
        status: true,
        message: "Program Step 4 - Evaluation criteria updated successfully",
        data: result,
      });
    } catch (error) {
      logger.error("Error in updateProgramStep4Evaluation:", error);

      if (error instanceof CustomError) {
        return res.status(error.statusCode).json({
          status: false,
          message: error.message,
          errors: error.errors || [],
        });
      }

      return res.status(500).json({
        status: false,
        message: "Internal server error during program Step 4 update",
        error: error.message,
      });
    }
  }

  /**
   * Update Step 5: Planning and program steps
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async updateProgramStep5Planning(req, res) {
    try {
      logger.info("Request received for updating Step 5: Planning");

      const { programId } = req.params;
      const planningData = req.body;

      // Call service to update planning
      const result = await programSetupService.updateProgramStep5Planning(
        programId,
        planningData
      );

      return res.status(200).json({
        status: true,
        message: "Program Step 5 - Planning updated successfully",
        data: result,
      });
    } catch (error) {
      logger.error("Error in updateProgramStep5Planning:", error);

      if (error instanceof CustomError) {
        return res.status(error.statusCode).json({
          status: false,
          message: error.message,
          errors: error.errors || [],
        });
      }

      return res.status(500).json({
        status: false,
        message: "Internal server error during program Step 5 update",
        error: error.message,
      });
    }
  }

  /**
   * Get current program status with phase and step information
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async getProgramCurrentStatus(req, res) {
    try {
      logger.info("Getting current program status", {
        programId: req.params.programId,
      });

      const { programId } = req.params;

      const statusResult = await programSetupService.getProgramCurrentStatus(
        programId
      );

      res.status(200).json({
        status: true,
        message: "Program current status retrieved successfully",
        data: statusResult,
      });
    } catch (error) {
      logger.error("Error getting program current status:", error);

      if (error instanceof CustomError) {
        return res.status(error.statusCode).json({
          status: false,
          message: error.message,
          error: error.name,
        });
      }

      res.status(500).json({
        status: false,
        message: "Internal server error while getting program current status",
        error: error.message,
      });
    }
  }

  /**
   * Create a complete program in one request (all 5 steps)
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async createCompleteProgram(req, res) {
    try {
      // Debug: Check if user is authenticated
      logger.info("createCompleteProgram - req.user:", req.user);

      if (!req.user) {
        return res.status(401).json({
          status: false,
          message: "User not authenticated",
          error: "AUTHENTICATION_REQUIRED",
        });
      }

      // Parse JSON data from FormData
      const programData = JSON.parse(req.body.programData);

      // Get uploaded files if present (multer.fields() structure)
      let logoProgram = null;
      let coordinatorSignature = null;

      if (req.files) {
        // Process logo upload
        if (req.files.logoProgram && req.files.logoProgram.length > 0) {
          const logoFile = req.files.logoProgram[0];
          logoProgram = `${process.env.API_URL}/${logoFile.path.replace(
            /\\/g,
            "/"
          )}`;
          logger.info(`Logo uploaded: ${logoProgram}`);
        }

        // Process coordinator signature upload
        if (
          req.files.coordinatorSignature &&
          req.files.coordinatorSignature.length > 0
        ) {
          const signatureFile = req.files.coordinatorSignature[0];
          coordinatorSignature = `${
            process.env.API_URL
          }/${signatureFile.path.replace(/\\/g, "/")}`;
          logger.info(
            `Coordinator signature uploaded: ${coordinatorSignature}`
          );
        }
      }

      const result = await programSetupService.createCompleteProgram(
        programData,
        logoProgram,
        coordinatorSignature,
        req.user
      );

      const completedStepsCount = result.completedSteps.length;
      const message = result.allStepsCompleted
        ? "Complete program created successfully! All 5 steps completed."
        : `Program created successfully! ${completedStepsCount}/5 steps completed (Steps 1, 2, 3, and 5 are mandatory, step 4 is optional).`;

      res.status(201).json({
        status: true,
        message: message,
        data: result,
      });
    } catch (error) {
      logger.error("Error creating complete program:", error);

      if (error instanceof CustomError) {
        return res.status(error.statusCode).json({
          status: false,
          message: error.message,
          error: error.name,
        });
      }

      res.status(500).json({
        status: false,
        message: "Internal server error while creating complete program",
        error: error.message,
      });
    }
  }

  /**
   * Get standard fields with optional filtering by applicant type and entity
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async getStandardFields(req, res) {
    try {
      const { applicantType, entity } = req.query;

      // Validate applicantType if provided
      if (
        applicantType &&
        !["naturalPerson", "legalEntity"].includes(applicantType)
      ) {
        return res.status(400).json({
          status: false,
          message:
            "Invalid applicantType. Must be 'naturalPerson' or 'legalEntity'",
        });
      }

      // Validate entity if provided
      if (entity && !["applicant", "project"].includes(entity)) {
        return res.status(400).json({
          status: false,
          message: "Invalid entity. Must be 'applicant' or 'project'",
        });
      }

      const StandardField = require("../models/StandardField");

      // Build query - filter by applicantType and/or entity if provided
      const query = {};
      if (applicantType) {
        query.applicableFor = { $in: [applicantType] };
      }
      if (entity) {
        query.entity = { $in: [entity] };
      }

      const standardFields = await StandardField.find(query).sort({ name: 1 });

      // Build message based on filters
      let message = "Standard fields retrieved successfully";
      const filters = [];
      if (applicantType) filters.push(`applicantType: ${applicantType}`);
      if (entity) filters.push(`entity: ${entity}`);

      if (filters.length > 0) {
        message = `Standard fields filtered by ${filters.join(
          ", "
        )} retrieved successfully`;
      }

      logger.info(
        `Found ${standardFields.length} standard fields${
          filters.length > 0 ? ` with filters: ${filters.join(", ")}` : ""
        }`
      );

      res.status(200).json({
        status: true,
        message,
        data: {
          ...(applicantType && { applicantType }),
          ...(entity && { entity }),
          count: standardFields.length,
          standardFields,
        },
      });
    } catch (error) {
      logger.error("Error getting standard fields:", error);

      if (error instanceof CustomError) {
        return res.status(error.statusCode).json({
          status: false,
          message: error.message,
          error: error.name,
        });
      }

      res.status(500).json({
        status: false,
        message: "Internal server error while getting standard fields",
        error: error.message,
      });
    }
  }

  // ===== END NEW STEP-BY-STEP METHODS =====

  /**
   * Get list of validation conditions by field type
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getConditionsByFieldType(req, res) {
    try {
      const { fieldType } = req.params;

      // Get conditions definition from the shared method
      const conditionsByType = this._getConditionsDefinition();

      // Validate field type
      if (!fieldType) {
        return res.status(400).json({
          status: false,
          message: "Field type is required",
        });
      }

      // Check if field type exists
      const upperFieldType = fieldType.toUpperCase();
      if (!conditionsByType[upperFieldType]) {
        return res.status(404).json({
          status: false,
          message: `No conditions available for field type: ${fieldType}`,
          availableTypes: Object.keys(conditionsByType),
        });
      }

      return res.status(200).json({
        status: true,
        message: `Conditions retrieved successfully for field type: ${fieldType}`,
        data: {
          fieldType: upperFieldType,
          conditions: conditionsByType[upperFieldType],
          totalConditions: conditionsByType[upperFieldType].length,
        },
      });
    } catch (error) {
      logger.error(`Error getting conditions by field type: ${error.message}`);

      return res.status(500).json({
        status: false,
        message: "An error occurred while retrieving conditions",
        error: error.message,
      });
    }
  }

  /**
   * Get the conditions definition for all field types
   * @returns {Object} Object containing conditions for each field type
   */
  _getConditionsDefinition() {
    return {
      TEXT: [
        {
          type: "REQUIRED",
          name: "Required",
          description: "Field is required",
          hasValue: false,
          hasValues: false,
          example: null,
        },
        {
          type: "MIN_LENGTH",
          name: "Minimum length",
          description: "Minimum number of characters",
          hasValue: true,
          hasValues: false,
          example: "5",
        },
        {
          type: "MAX_LENGTH",
          name: "Maximum length",
          description: "Maximum number of characters",
          hasValue: true,
          hasValues: false,
          example: "100",
        },
        {
          type: "REGEX",
          name: "Regular expression",
          description: "Field must match a pattern",
          hasValue: true,
          hasValues: false,
          example: "^[A-Za-z]+$",
        },
      ],
      NUMBER: [
        {
          type: "REQUIRED",
          name: "Required",
          description: "Field is required",
          hasValue: false,
          hasValues: false,
          example: null,
        },
        {
          type: "MIN_VALUE",
          name: "Minimum value",
          description: "Minimum numeric value",
          hasValue: true,
          hasValues: false,
          example: "0",
        },
        {
          type: "MAX_VALUE",
          name: "Maximum value",
          description: "Maximum numeric value",
          hasValue: true,
          hasValues: false,
          example: "1000",
        },
        {
          type: "BETWEEN",
          name: "Between two values",
          description: "The value must be between two numbers",
          hasValue: false,
          hasValues: true,
          example: "[10, 100]",
        },
        {
          type: "EQUALS",
          name: "Equals",
          description: "The value must be exactly equal",
          hasValue: true,
          hasValues: false,
          example: "18",
        },
        {
          type: "GREATER_THAN",
          name: "Greater than",
          description: "The value must be greater than",
          hasValue: true,
          hasValues: false,
          example: "0",
        },
        {
          type: "LESS_THAN",
          name: "Less than",
          description: "The value must be less than",
          hasValue: true,
          hasValues: false,
          example: "100",
        },
      ],
      DATE: [
        {
          type: "REQUIRED",
          name: "Required",
          description: "Field is required",
          hasValue: false,
          hasValues: false,
          example: null,
        },
        {
          type: "MIN_DATE",
          name: "Minimum date",
          description: "Earliest allowed date",
          hasValue: true,
          hasValues: false,
          example: "2023-01-01",
        },
        {
          type: "MAX_DATE",
          name: "Maximum date",
          description: "Latest allowed date",
          hasValue: true,
          hasValues: false,
          example: "2025-12-31",
        },
        {
          type: "BETWEEN",
          name: "Between two dates",
          description: "The date must be between two dates",
          hasValue: false,
          hasValues: true,
          example: "['2023-01-01', '2025-12-31']",
        },
      ],
      BOOLEAN: [
        {
          type: "REQUIRED",
          name: "Required",
          description: "Field is required",
          hasValue: false,
          hasValues: false,
          example: null,
        },
        {
          type: "EQUALS",
          name: "Must be true",
          description: "The value must be true",
          hasValue: true,
          hasValues: false,
          example: "true",
        },
        {
          type: "NOT_EQUALS",
          name: "Must be false",
          description: "The value must be false",
          hasValue: true,
          hasValues: false,
          example: "false",
        },
      ],
      SELECT: [
        {
          type: "REQUIRED",
          name: "Required",
          description: "Field is required",
          hasValue: false,
          hasValues: false,
          example: null,
        },
        {
          type: "IN_LIST",
          name: "Must be in list",
          description: "The value must be one of the allowed options",
          hasValue: false,
          hasValues: true,
          example: "['option1', 'option2', 'option3']",
        },
        {
          type: "NOT_IN_LIST",
          name: "Must not be in list",
          description: "The value must not be one of the forbidden options",
          hasValue: false,
          hasValues: true,
          example: "['forbidden1', 'forbidden2']",
        },
      ],
      MULTI_SELECT: [
        {
          type: "REQUIRED",
          name: "Required",
          description: "At least one option must be selected",
          hasValue: false,
          hasValues: false,
          example: null,
        },
        {
          type: "IN_LIST",
          name: "Values must be in list",
          description: "All selected values must be from allowed options",
          hasValue: false,
          hasValues: true,
          example: "['option1', 'option2', 'option3']",
        },
        {
          type: "MIN_LENGTH",
          name: "Minimum selections",
          description: "Minimum number of options that must be selected",
          hasValue: true,
          hasValues: false,
          example: "2",
        },
        {
          type: "MAX_LENGTH",
          name: "Maximum selections",
          description: "Maximum number of options that can be selected",
          hasValue: true,
          hasValues: false,
          example: "5",
        },
      ],
      RANGE: [
        {
          type: "REQUIRED",
          name: "Required",
          description: "Field is required",
          hasValue: false,
          hasValues: false,
          example: null,
        },
        {
          type: "MIN_VALUE",
          name: "Minimum value",
          description: "Minimum value for the range",
          hasValue: true,
          hasValues: false,
          example: "0",
        },
        {
          type: "MAX_VALUE",
          name: "Maximum value",
          description: "Maximum value for the range",
          hasValue: true,
          hasValues: false,
          example: "100",
        },
        {
          type: "BETWEEN",
          name: "Range must be within bounds",
          description: "The entire range must be within specified bounds",
          hasValue: false,
          hasValues: true,
          example: "[0, 100]",
        },
      ],
      EMAIL: [
        {
          type: "REQUIRED",
          name: "Required",
          description: "Field is required",
          hasValue: false,
          hasValues: false,
          example: null,
        },
        {
          type: "REGEX",
          name: "Email format validation",
          description: "Email must be in valid format",
          hasValue: true,
          hasValues: false,
          example: "^[^@]+@[^@]+\\.[^@]+$",
        },
        {
          type: "IN_LIST",
          name: "Allowed domains",
          description: "Email domain must be from allowed list",
          hasValue: false,
          hasValues: true,
          example: "['company.com', 'organization.org']",
        },
        {
          type: "NOT_IN_LIST",
          name: "Blocked domains",
          description: "Email domain must not be from blocked list",
          hasValue: false,
          hasValues: true,
          example: "['spam.com', 'blocked.net']",
        },
      ],
      PHONE: [
        {
          type: "REQUIRED",
          name: "Required",
          description: "Field is required",
          hasValue: false,
          hasValues: false,
          example: null,
        },
        {
          type: "REGEX",
          name: "Phone format validation",
          description: "Phone number must match the specified format",
          hasValue: true,
          hasValues: false,
          example: "^\\+?[1-9]\\d{1,14}$",
        },
        {
          type: "MIN_LENGTH",
          name: "Minimum length",
          description: "Minimum number of digits",
          hasValue: true,
          hasValues: false,
          example: "10",
        },
        {
          type: "MAX_LENGTH",
          name: "Maximum length",
          description: "Maximum number of digits",
          hasValue: true,
          hasValues: false,
          example: "15",
        },
      ],
      URL: [
        {
          type: "REQUIRED",
          name: "Required",
          description: "Field is required",
          hasValue: false,
          hasValues: false,
          example: null,
        },
        {
          type: "REGEX",
          name: "URL format validation",
          description: "URL must be in valid format",
          hasValue: true,
          hasValues: false,
          example: "^https?:\\/\\/.+",
        },
        {
          type: "IN_LIST",
          name: "Allowed protocols",
          description: "URL protocol must be from allowed list",
          hasValue: false,
          hasValues: true,
          example: "['https', 'http']",
        },
        {
          type: "NOT_IN_LIST",
          name: "Blocked domains",
          description: "URL domain must not be from blocked list",
          hasValue: false,
          hasValues: true,
          example: "['malicious.com', 'blocked.net']",
        },
      ],
    };
  }

  /**
   * Get all available field types and their conditions
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllFieldTypesAndConditions(req, res) {
    try {
      // Get all field types from StandardField model
      const StandardField = require("../models/StandardField");
      const fieldTypesFromSchema = StandardField.schema.path("type").enumValues;

      // Get conditions definition
      const conditionsByType = this._getConditionsDefinition();

      // Build response with only the field types that exist in the schema
      const filteredConditions = {};
      fieldTypesFromSchema.forEach((fieldType) => {
        filteredConditions[fieldType] = conditionsByType[fieldType] || [];
      });

      return res.status(200).json({
        status: true,
        message: "All field types and conditions retrieved successfully",
        data: {
          fieldTypes: fieldTypesFromSchema,
          conditionsByType: filteredConditions,
          totalFieldTypes: fieldTypesFromSchema.length,
        },
      });
    } catch (error) {
      logger.error(
        `Error getting all field types and conditions: ${error.message}`
      );

      return res.status(500).json({
        status: false,
        message:
          "An error occurred while retrieving all field types and conditions",
        error: error.message,
      });
    }
  }
}

module.exports = new ProgramSetupController();
