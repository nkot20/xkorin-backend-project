const candidaterRepository = require("../repositories/CandidaterRepository");
const { ParticipantStatus } = require("../utils/enum");
const {
  CandidaterMissingParametersError,
  CandidaterProgramClosedError,
  CandidaterUnauthorizedProjectError,
  CandidaterCriteriaNotMetError,
  CandidaterAlreadyAppliedError,
  CandidaterCreationFailedError,
} = require("../exceptions/candidater");
const { UserNotFoundError } = require("../exceptions/UserNotFoundError");
const ProjectNotFoundError = require("../exceptions/project/ProjectNotFoundError");
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const logger = require("../logger");

class CandidaterService {
  /**
   * Apply to a program
   * @param {string} programId - Program ID
   * @param {string} usagerId - User ID
   * @param {string} projectId - Project ID
   * @param {Object} formData - Form data
   * @returns {Promise<Object>} - Application result
   */
  async applyToProgram(programId, usagerId, projectId, formData) {
    try {
      // Validate required parameters
      if (!programId || !usagerId || !projectId) {
        throw new CandidaterMissingParametersError();
      }

      // 1. Check if program exists and is open
      const program = await candidaterRepository.findProgramById(programId);
      if (!program) {
        logger.info(`Program not found: ${programId}`);
        throw new ProgramNotFoundError();
      }

      if (program.status !== "Open") {
        logger.info(
          `Program is not open: ${programId}, status: ${program.status}`
        );
        throw new CandidaterProgramClosedError();
      }

      // 2. Get user information
      const usager = await candidaterRepository.findUsagerById(usagerId);
      if (!usager) {
        throw new UserNotFoundError();
      }

      // Get associated user information
      const user = await candidaterRepository.findUserByIds(usager.user_id);
      const userEmail = user ? user.email : null;
      const userTel = user ? user.mobile_no : usager.mobile_no;

      // 3. Get project
      const project = await candidaterRepository.findProjectById(projectId);
      if (!project) {
        throw new ProjectNotFoundError();
      }

      // 4. Verify project belongs to user
      if (project.usagerId.toString() !== usager._id.toString()) {
        throw new CandidaterUnauthorizedProjectError();
      }

      // 5. Get program eligibility criteria
      const eligibilityCriteria =
        await candidaterRepository.findEligibilityCriteria(programId);

      // 6. Check if all required criteria are met
      const validationErrors = this.validateEligibilityCriteria(
        eligibilityCriteria,
        formData,
        user || {},
        usager
      );

      if (validationErrors.length > 0) {
        throw new CandidaterCriteriaNotMetError(validationErrors);
      }

      // 7. Check if user has already applied to this program with this project
      // Build the query dynamically to avoid including conditions with null/undefined values
      const participantQuery = { programId };
      const orConditions = [];

      if (userEmail) {
        orConditions.push({ email: userEmail, programId });
      }

      if (userTel) {
        orConditions.push({ tel: userTel, programId });
      }

      // Only use $or if there are conditions to check
      let existingParticipant = null;
      if (orConditions.length > 0) {
        existingParticipant = await candidaterRepository.findParticipant({
          $or: orConditions,
        });
      }

      // Also check if there already exists a program-project link for this project
      const existingProgramProject = await candidaterRepository.findOne(
        "ProgramProject",
        {
          programId,
          projectId,
        }
      );

      logger.info(
        `Query for participant: ${JSON.stringify({ $or: orConditions })}`
      );
      logger.info(`Participant found: ${existingParticipant ? "yes" : "no"}`);

      logger.info(
        `Query for programProject: ${JSON.stringify({ programId, projectId })}`
      );
      logger.info(
        `ProgramProject found: ${existingProgramProject ? "yes" : "no"}`
      );

      if (existingParticipant || existingProgramProject) {
        logger.info(
          `User has already applied to program: ${programId}, user: ${usagerId}, project: ${projectId}`
        );
        throw new CandidaterAlreadyAppliedError();
      }

      // 8. Get program phases
      const programPhases = await candidaterRepository.findProgramPhases(
        programId
      );

      // 9. Prepare phases_status data
      const phases_status = programPhases.map((phase) => {
        return {
          phaseId: phase.phaseId._id,
          status: "failed", // Default value to be modified below
          steps: phase.steps.map((step) => ({
            stepId: step.stepId._id,
            status: "failed", // Default value to be modified below
          })),
        };
      });

      // Set only first phase and first step as "in_progress"
      if (phases_status.length > 0) {
        // All phases are in "failed" state by default (as secure fallback)
        phases_status.forEach((phase) => {
          phase.status = "failed";
          phase.steps.forEach((step) => {
            step.status = "failed";
          });
        });

        // Except first phase and its first step
        if (phases_status[0]) {
          phases_status[0].status = "in_progress";
          if (phases_status[0].steps && phases_status[0].steps.length > 0) {
            phases_status[0].steps[0].status = "in_progress";
          }
        }
      }

      // 10. Save participant with form data
      const participantData = {
        email: userEmail,
        tel: userTel,
        programId,
        promoterName: usager.function,
        companyName: formData.company_name || formData["Company Name"] || "", // If available in submitted data
        status: ParticipantStatus.REGISTERED,
        registeredAt: new Date(),
        // Save all form data
        formData: formData,
      };

      const participant = await candidaterRepository.saveParticipant(
        participantData
      );

      // 11. Create program-project link with phases
      const programProjectData = {
        programId,
        projectId,
        phases_status: phases_status,
      };

      const programProject = await candidaterRepository.saveProgramProject(
        programProjectData
      );

      // 12. Update program with user
      await candidaterRepository.updateProgramAddUser(programId, usager._id);

      return {
        participantId: participant._id,
        programProjectId: programProject._id,
        phases: phases_status,
      };
    } catch (error) {
      logger.error(`Error during application: ${error.message}`, { error });

      // Check for specific error types using instanceof
      if (
        error instanceof CandidaterMissingParametersError ||
        error instanceof CandidaterProgramClosedError ||
        error instanceof CandidaterUnauthorizedProjectError ||
        error instanceof CandidaterCriteriaNotMetError ||
        error instanceof CandidaterAlreadyAppliedError ||
        error instanceof UserNotFoundError ||
        error instanceof ProjectNotFoundError ||
        error instanceof ProgramNotFoundError
      ) {
        throw error;
      }

      // Otherwise, wrap it in a CandidaterCreationFailedError
      throw new CandidaterCreationFailedError(error);
    }
  }

  /**
   * Validate eligibility criteria
   * @param {Array} criteria - Eligibility criteria
   * @param {Object} formData - Submitted form data
   * @param {Object} user - User data
   * @param {Object} usager - Usager data
   * @returns {Array} - List of validation errors
   */
  validateEligibilityCriteria(criteria, formData, user, usager) {
    const errors = [];

    try {
      // Combine user and usager for value lookup
      const userData = {
        ...user,
        ...usager.toObject(),
      };

      criteria.forEach((criterion) => {
        const standardField = criterion.standardFieldId;
        const fieldName = standardField.name;

        // Check if value is present in formData or userData
        let fieldValue = formData[fieldName];

        if (fieldValue === undefined && userData[fieldName] !== undefined) {
          // If value is not in formData but exists in userData, use it
          fieldValue = userData[fieldName];
          // Add this value to formData for uniform validation
          formData[fieldName] = fieldValue;
        }

        // Apply validation rules
        criterion.validationRules.forEach((rule) => {
          const validationError = this.validateRule(
            rule,
            fieldValue,
            fieldName,
            standardField.type
          );
          if (validationError) {
            errors.push(validationError);
          }
        });
      });
    } catch (error) {
      logger.error(`Error validating eligibility criteria: ${error.message}`, {
        error,
      });
    }

    return errors;
  }

  /**
   * Validate a single rule
   * @param {Object} rule - Validation rule
   * @param {*} value - Value to validate
   * @param {string} fieldName - Field name
   * @param {string} fieldType - Field type
   * @returns {Object|null} - Validation error or null
   */
  validateRule(rule, value, fieldName, fieldType) {
    const { type, errorMessage } = rule;

    // Handle required fields
    if (
      type === "REQUIRED" &&
      (value === undefined || value === null || value === "")
    ) {
      return {
        field: fieldName,
        type,
        message: errorMessage || `${fieldName} is required`,
      };
    }

    // Skip further validation if value is not provided and not required
    if (value === undefined || value === null || value === "") {
      return null;
    }

    // Handle other validation types
    switch (type) {
      case "MIN_VALUE":
        if (parseFloat(value) < parseFloat(rule.value)) {
          return {
            field: fieldName,
            type,
            message:
              errorMessage || `${fieldName} must be at least ${rule.value}`,
          };
        }
        break;

      case "MAX_VALUE":
        if (parseFloat(value) > parseFloat(rule.value)) {
          return {
            field: fieldName,
            type,
            message:
              errorMessage || `${fieldName} must be at most ${rule.value}`,
          };
        }
        break;

      case "MIN_LENGTH":
        if (String(value).length < parseInt(rule.value)) {
          return {
            field: fieldName,
            type,
            message:
              errorMessage ||
              `${fieldName} must be at least ${rule.value} characters`,
          };
        }
        break;

      case "MAX_LENGTH":
        if (String(value).length > parseInt(rule.value)) {
          return {
            field: fieldName,
            type,
            message:
              errorMessage ||
              `${fieldName} must be at most ${rule.value} characters`,
          };
        }
        break;

      case "REGEX":
        if (!new RegExp(rule.value).test(String(value))) {
          return {
            field: fieldName,
            type,
            message: errorMessage || `${fieldName} format is invalid`,
          };
        }
        break;

      case "IN_LIST":
        if (!rule.values.includes(value)) {
          return {
            field: fieldName,
            type,
            message:
              errorMessage ||
              `${fieldName} must be one of: ${rule.values.join(", ")}`,
          };
        }
        break;

      case "NOT_IN_LIST":
        if (rule.values.includes(value)) {
          return {
            field: fieldName,
            type,
            message:
              errorMessage ||
              `${fieldName} must not be one of: ${rule.values.join(", ")}`,
          };
        }
        break;

      case "EQUALS":
        if (value !== rule.value) {
          return {
            field: fieldName,
            type,
            message:
              errorMessage || `${fieldName} must be equal to ${rule.value}`,
          };
        }
        break;

      case "NOT_EQUALS":
        if (value === rule.value) {
          return {
            field: fieldName,
            type,
            message:
              errorMessage || `${fieldName} must not be equal to ${rule.value}`,
          };
        }
        break;

      default:
        // Unknown validation type, skip
        break;
    }

    return null;
  }
}

module.exports = new CandidaterService();
