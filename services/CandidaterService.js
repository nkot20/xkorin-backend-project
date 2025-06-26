const candidaterRepository = require("../repositories/CandidaterRepository");
const { ParticipantStatus } = require("../utils/enum");
const emailService = require("./emailService");
const {
  CandidaterMissingParametersError,
  CandidaterProgramClosedError,
  CandidaterUnauthorizedProjectError,
  CandidaterCriteriaNotMetError,
  CandidaterAlreadyAppliedError,
  CandidaterCreationFailedError,
  CandidaterMaxParticipantsReachedError,
} = require("../exceptions/candidater");
const { UserNotFoundError } = require("../exceptions/UserNotFoundError");
const ProjectNotFoundError = require("../exceptions/project/ProjectNotFoundError");
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const logger = require("../logger");
const UsagerCompanyRepository = require("../repositories/UsagerCompanyRepository");
const CompanyRepository = require("../repositories/CompanyRepository");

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

      // 1.1. Check if maximum number of participants has been reached
      if (program.numberOfParticipants > 0) {
        const currentParticipantsCount =
          await candidaterRepository.countParticipants({
            programId,
            status: { $in: ["registered", "approved", "preselected"] },
          });

        if (currentParticipantsCount >= program.numberOfParticipants) {
          logger.info(
            `Program has reached maximum participants: ${programId}, max: ${program.numberOfParticipants}, current: ${currentParticipantsCount}`
          );
          throw new CandidaterMaxParticipantsReachedError();
        }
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

      // 2.1. Get company and promoter information via UserCompany relationship
      let promoterName = null;
      let companyName = null;

      try {
        // Find the user company relationship for this usager
        const usagerCompanyRelations =
          await UsagerCompanyRepository.findByUsagerId(usagerId);

        if (usagerCompanyRelations && usagerCompanyRelations.length > 0) {
          // Find the company where user is promoter
          const promoterRelation = usagerCompanyRelations.find(
            (relation) => relation.isPromoter === true
          );

          if (promoterRelation && promoterRelation.company) {
            // Get company name
            const company = await CompanyRepository.getCompany(
              promoterRelation.company
            );
            if (company) {
              companyName = company.name;
            }

            // Get promoter name from user
            if (user) {
              promoterName = user.name;
            }
          }
        }
      } catch (companyError) {
        logger.warn(
          `Could not fetch company information for usager ${usagerId}: ${companyError.message}`
        );
        // Continue with null values
      }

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

      // 6. Validate criteria and calculate eligibility percentage
      const validationErrors = this.validateEligibilityCriteria(
        eligibilityCriteria,
        formData,
        user || {},
        usager
      );

      // Calculate eligibility percentage regardless of validation errors
      const eligibilityPercentage = this.calculateEligibilityPercentage(
        eligibilityCriteria,
        formData,
        user || {},
        usager
      );

      // Log validation errors but continue with application
      if (validationErrors.length > 0) {
        logger.info(
          `Validation errors found but continuing with application:`,
          {
            errors: validationErrors,
            eligibilityPercentage,
          }
        );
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

      // 9. Prepare phases_status data avec phase et step spécifiques
      const phases_status = programPhases.map((phase) => {
        const isTargetPhase =
          phase.phaseId._id.toString() === "67e209c6fcaf986a824946b6"; // Phase identification beneficiaries

        return {
          phaseId: phase.phaseId._id,
          status: isTargetPhase ? "in_progress" : "failed", // Target phase is in progress, other phases are failed
          steps: phase.steps.map((step) => {
            const isTargetStep =
              step.stepId._id.toString() === "67ee5e43c7ae04ebe100a02d"; // Step candidature
            return {
              stepId: step.stepId._id,
              status: isTargetPhase && isTargetStep ? "in_progress" : "failed", // Target step is in progress, other steps are failed
            };
          }),
        };
      });

      // 10. Save participant with correct information
      const participantData = {
        email: userEmail,
        tel: userTel,
        programId,
        promoterName: promoterName || "", // Use promoter name from company relation or fallback to usager.function
        companyName: companyName || "", // Use company name from company relation
        status:
          eligibilityPercentage === 100
            ? ParticipantStatus.REGISTERED
            : ParticipantStatus.REJECTED,
        registeredAt: new Date(),
        eligibilityPercentage: eligibilityPercentage,
      };

      const participant = await candidaterRepository.saveParticipant(
        participantData
      );

      // 11. Create program-project link with phases and form data
      const programProjectData = {
        programId,
        projectId,
        phases_status: phases_status,
        formData: formData, // Save form data in ProgramProject instead of Participant
      };

      const programProject = await candidaterRepository.saveProgramProject(
        programProjectData
      );

      // 12. Update program with user
      await candidaterRepository.updateProgramAddUser(programId, usager._id);

      // 13. Send confirmation email with eligibility percentage
      try {
        // Use user name from User model for participantName
        const participantName = user ? user.name : usager.function;

        await emailService.sendApplicationConfirmationEmail({
          email: userEmail,
          participantName: participantName,
          programName: program.name,
          eligibilityPercentage: eligibilityPercentage,
          projectTitle: project.title,
        });
        logger.info(
          `Confirmation email sent to ${userEmail} for program ${programId}`
        );
      } catch (emailError) {
        logger.error(
          `Failed to send confirmation email: ${emailError.message}`,
          { emailError }
        );
      }

      return {
        participantId: participant._id,
        programProjectId: programProject._id,
        phases: phases_status,
        eligibilityPercentage: eligibilityPercentage,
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
        error instanceof CandidaterMaxParticipantsReachedError ||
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

  /**
   * Calculate eligibility percentage based on criteria and form data
   * Follows the exact logic from the Python script
   * @param {Array} criteria - Eligibility criteria
   * @param {Object} formData - Submitted form data
   * @param {Object} user - User data
   * @param {Object} usager - Usager data
   * @returns {number} - Eligibility percentage (0-100)
   */
  calculateEligibilityPercentage(criteria, formData, user, usager) {
    try {
      // Combine user and usager data for evaluation
      const userData = {
        ...user,
        ...usager.toObject(),
        ...formData,
      };

      // Group criteria by groups
      const groups = this.groupCriteriaByTarget(criteria);

      let maxPercentage = 0;

      // Calculate percentage for each group and take the maximum (alt_rank_candidates logic)
      Object.keys(groups).forEach((groupKey) => {
        const groupCriteria = groups[groupKey];

        if (groupCriteria.length === 0) {
          return; // Skip empty groups
        }

        let totalWeight = 0; // total in Python
        let passedWeight = 0; // passed in Python

        groupCriteria.forEach((criterion) => {
          const fieldName = criterion.standardFieldId.name;
          const fieldValue = userData[fieldName];
          const weight = this.getFieldWeight(criterion);

          totalWeight += weight;

          // Check if criterion is satisfied (similar to Python comparatives logic)
          let criterionPassed = false;
          criterion.validationRules.forEach((rule) => {
            if (
              this.evaluateRule(
                rule,
                fieldValue,
                criterion.standardFieldId.type
              )
            ) {
              criterionPassed = true;
            }
          });

          if (criterionPassed) {
            passedWeight += weight;
          }
        });

        // Calculate group percentage: (passed/total)*100
        const groupPercentage =
          totalWeight > 0 ? (passedWeight / totalWeight) * 100 : 0;

        // Take the maximum percentage across all groups
        if (groupPercentage > maxPercentage) {
          maxPercentage = groupPercentage;
        }
      });

      return Math.round(maxPercentage);
    } catch (error) {
      logger.error(
        `Error calculating eligibility percentage: ${error.message}`,
        {
          error,
        }
      );
      return 0;
    }
  }

  /**
   * Group criteria by target groups (similar to Python conditions groups)
   * @param {Array} criteria - Eligibility criteria
   * @returns {Object} - Grouped criteria
   */
  groupCriteriaByTarget(criteria) {
    const groups = {
      women: [], // group1
      youth: [], // group2
      general: [], // general group for other criteria
    };

    criteria.forEach((criterion) => {
      const fieldName = criterion.standardFieldId.name.toLowerCase();

      // Analyze validation rules to determine group classification
      let isWomenCriteria = false;
      let isYouthCriteria = false;

      // Check if it's a gender/women-specific criterion
      if (fieldName.includes("gender") || fieldName.includes("genre")) {
        // Check if the rule specifically targets women
        criterion.validationRules.forEach((rule) => {
          if (
            rule.type === "EQUALS" &&
            (rule.value === "F" ||
              rule.value === "FEMININ" ||
              rule.value === "Female")
          ) {
            isWomenCriteria = true;
          }
        });
      }

      // Check if it's an age/youth-specific criterion
      if (fieldName.includes("age") || fieldName.includes("birthdate")) {
        // Check if the rule targets youth (less than certain age)
        criterion.validationRules.forEach((rule) => {
          if (
            (rule.type === "LESS_THAN" || rule.type === "MAX_VALUE") &&
            parseInt(rule.value) <= 35
          ) {
            // Consider youth as <= 35
            isYouthCriteria = true;
          }
        });
      }

      // Classification logic
      if (isWomenCriteria) {
        groups.women.push(criterion);
      } else if (isYouthCriteria) {
        groups.youth.push(criterion);
      } else {
        // Add to both women and youth groups if it's a general criterion
        // This follows the Python logic where location, activity_sector, children
        // appear in both group1 and group2
        if (
          fieldName.includes("location") ||
          fieldName.includes("lieu") ||
          fieldName.includes("activity") ||
          fieldName.includes("secteur") ||
          fieldName.includes("children") ||
          fieldName.includes("enfants")
        ) {
          groups.women.push(criterion);
          groups.youth.push(criterion);
        } else {
          groups.general.push(criterion);
        }
      }
    });

    return groups;
  }

  /**
   * Get weight for a field based on its OptionId value (dynamic from database)
   * @param {Object} criterion - Criterion object with populated optionId
   * @returns {number} - Weight value from option.value
   */
  getFieldWeight(criterion) {
    try {
      // Use the value from the populated optionId
      if (criterion.optionId && criterion.optionId.value !== undefined) {
        return criterion.optionId.value;
      }

      // Fallback to a default weight if optionId is not populated or value is missing
      logger.warn(
        `Missing option value for criterion ${criterion._id}, using default weight`
      );
      return 3; // Default weight
    } catch (error) {
      logger.error(`Error getting field weight: ${error.message}`);
      return 3; // Default weight in case of error
    }
  }

  /**
   * Evaluate a rule against a value (Python comparatives functions)
   * @param {Object} rule - Validation rule
   * @param {*} value - Value to evaluate
   * @param {string} fieldType - Field type
   * @returns {boolean} - Whether rule is satisfied
   */
  evaluateRule(rule, value, fieldType) {
    if (value === undefined || value === null) {
      return rule.type !== "REQUIRED";
    }

    switch (rule.type) {
      case "REQUIRED":
        return value !== "" && value !== null && value !== undefined;

      case "EQUALS": // equals function in Python
        return value === rule.value;

      case "NOT_EQUALS": // different function in Python
        return value !== rule.value;

      case "IN_LIST": // belongs_to function in Python
        return rule.values && rule.values.includes(value);

      case "NOT_IN_LIST": // doesnt_belong_to function in Python
        return rule.values && !rule.values.includes(value);

      case "GREATER_THAN": // greater_than function in Python
        return parseFloat(value) > parseFloat(rule.value);

      case "GREATER_OR_EQUALS": // greater_or_equals function in Python
        return parseFloat(value) >= parseFloat(rule.value);

      case "LESS_THAN": // less_than function in Python
        return parseFloat(value) < parseFloat(rule.value);

      case "LESS_OR_EQUALS": // less_or_equals function in Python
        return parseFloat(value) <= parseFloat(rule.value);

      case "MIN_VALUE": // Equivalent to greater_or_equals
        return parseFloat(value) >= parseFloat(rule.value);

      case "MAX_VALUE": // Equivalent to less_or_equals
        return parseFloat(value) <= parseFloat(rule.value);

      case "BETWEEN": // inclusive_between function in Python
        if (rule.values && rule.values.length === 2) {
          const minVal = parseFloat(rule.values[0]);
          const maxVal = parseFloat(rule.values[1]);
          const numVal = parseFloat(value);
          return numVal >= minVal && numVal <= maxVal;
        }
        return false;

      default:
        return true; // Unknown rule type, consider as passed
    }
  }
}

module.exports = new CandidaterService();
