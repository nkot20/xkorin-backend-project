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
} = require("../exceptions/candidater");
const UserNotFoundError = require("../exceptions/UserNotFoundError");
const ProjectNotFoundError = require("../exceptions/project/ProjectNotFoundError");
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const logger = require("../logger");
const UserRepository = require("../repositories/UserRepository");
const UserOrganizationRepository = require("../repositories/UserOrganizationRepository");
const Organization = require("../models/Organization");

class CandidaterService {
  /**
   * Apply to a program
   * @param {string} programId - Program ID
   * @param {string} userId - User ID
   * @param {string} projectId - Project ID
   * @param {Object} formData - Form data
   * @returns {Promise<Object>} - Application result
   */
  async applyToProgram(programId, userId, projectId, formData) {
    try {
      // Validate required parameters
      if (!programId || !userId || !projectId) {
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
      const user = await UserRepository.findOne({ _id: userId });
      if (!user) {
        logger.info(`User not found: ${userId}`);
        throw new UserNotFoundError();
      }

      // 3. Find the program creator's organization through Prog_Int_Actors
      const { ProgIntActors } = require("../models/Prog_Int_Actors");
      const creatorStakeholder = await ProgIntActors.findOne({
        ProgramId: programId,
        creator: true, // Recherche de l'entrée où creator est true
      }).populate("UserOrganisationId");

      if (!creatorStakeholder || !creatorStakeholder.UserOrganisationId) {
        logger.info(`No creator found for program ${programId}`);
        throw new UserNotFoundError();
      }

      // 4. Get the creator's organization (not the current user's organization)
      const creatorUserOrganisation = creatorStakeholder.UserOrganisationId;
      const organization = await Organization.findById(
        creatorUserOrganisation.organisation_id
      );

      if (!organization) {
        logger.info(
          `Organization not found for creator of program ${programId}`
        );
        throw new UserNotFoundError();
      }

      // 5. For candidature validation, we use the creator's organization info
      // The current user (candidate) doesn't need to be in the same organization
      logger.info(
        `Using creator's organization ${organization._id} for program ${programId} candidature by user ${userId}`
      );
      const userEmail = user.email;
      const userTel = user.mobile_no;

      // 6. Get organization information from the creator's organization
      let promoterName = null;
      let organizationName = null;

      if (organization) {
        organizationName = organization.name;
        promoterName =
          organization.contact_name || organization.manager_name || user.name;
        logger.info(`Program organization: ${organizationName}`);
      }

      // 6. Get project
      const project = await candidaterRepository.findProjectById(projectId);
      if (!project) {
        throw new ProjectNotFoundError();
      }

      // 7. Note: Project ownership validation removed since usagerId field is commented out
      // The project validation is now handled through the user organization relationship
      logger.info(
        `Project ${projectId} found and validated for user ${userId}`
      );

      // 8. Get program eligibility criteria
      const eligibilityCriteria =
        await candidaterRepository.findEligibilityCriteria(programId);

      // 9. Validate criteria and calculate eligibility percentage
      // Note: We use only user data since userOrganisation refers to the creator's org, not the candidate's
      const validationErrors = this.validateEligibilityCriteria(
        eligibilityCriteria,
        formData,
        user || {},
        {} // No userOrganisation for the candidate
      );

      // Calculate eligibility percentage regardless of validation errors
      const eligibilityPercentage = this.calculateEligibilityPercentage(
        eligibilityCriteria,
        formData,
        user || {},
        {} // No userOrganisation for the candidate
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
          `User has already applied to program: ${programId}, user: ${userId}, project: ${projectId}`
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
          status: isTargetPhase ? "in progress" : "pending", // Target phase is in progress, other phases are pending
          steps: phase.steps.map((step) => {
            const isTargetStep =
              step.stepId._id.toString() === "67ee5e43c7ae04ebe100a02d"; // Step candidature
            return {
              stepId: step.stepId._id,
              status: isTargetPhase && isTargetStep ? "in progress" : "pending", // Target step is in progress, other steps are pending
            };
          }),
        };
      });

      // 10. Save participant with correct information
      const participantData = {
        email: userEmail,
        tel: userTel,
        programId,
        promoterName: promoterName || "", // Use promoter name from organization relation
        companyName: organizationName || "", // Use organization name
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

      // 11.5. SCENARIO A: Check if project already has an evaluation (exam)
      // If yes, calculate and save the initial index
      let updatedProgramProject = programProject; // Keep reference to potentially updated programProject
      try {
        const CorporateProject = require("../models/CorporateProject");
        const Exam = require("../models/Exam");

        // Find the CorporateProject link for this project
        const corporateProject = await CorporateProject.findOne({
          projectId: { $in: [projectId] }
        });

        if (corporateProject) {
          // Check if there's a completed exam for this corporate project
          const existingExam = await Exam.findOne({
            corporateProjectId: corporateProject._id,
            status: "completed"
          }).sort({ createdAt: -1 }); // Get the most recent completed exam

          if (existingExam && existingExam._id) {
            logger.info(
              `SCENARIO A: Found existing exam ${existingExam._id} for project ${projectId}. Calculating initial indices...`
            );

            // Use the helper function to calculate and save both indices
            const imprintService = require("./ImprintService");
            const indicesResult = await imprintService.calculateAndSaveInitialIndices(
              existingExam._id.toString(),
              programProject._id.toString(),
              programId,
              "en"
            );

            // Update the programProject reference with the updated version from the result
            if (indicesResult && indicesResult.programProject) {
              updatedProgramProject = indicesResult.programProject;
            }

            logger.info(
              `Successfully calculated initial indices for candidature. Global: ${indicesResult.globalScore}, Program: ${indicesResult.programScore}`
            );
          } else {
            logger.info(
              `SCENARIO B: No existing exam found for project ${projectId}. User will need to evaluate later.`
            );
          }
        }
      } catch (examCheckError) {
        logger.error(
          `Error checking for existing exam during candidature: ${examCheckError.message}`,
          { error: examCheckError.stack }
        );
        // Don't fail the candidature if index calculation fails
      }

      // Initialize program project steps
      try {
        const ProgramProjectStepService = require("./ProgramProjectStepService");
        
        logger.info(`Starting step initialization for programProject ${programProject._id}, program ${programId}`);
        
        const initializedSteps = await ProgramProjectStepService.initializeStepsForProject(
          programProject._id,
          programId
        );
        
        logger.info(`Step initialization result: ${initializedSteps ? initializedSteps.length : 'null'} steps created`);
        
        // Update step status based on eligibility
        if (eligibilityPercentage === 100) {
          // If 100% eligible, move to next phase
          await ProgramProjectStepService.updateStepStatus(
            programProject._id,
            "CANDIDATURE_APPROVED",
            {
              eligibilityPercentage,
              approvedAt: new Date(),
              autoApproved: true
            }
          );
          logger.info(
            `Project ${programProject._id} auto-approved with 100% eligibility`
          );
        } else {
          // If not 100%, stay in candidature phase waiting for threshold processing
          await ProgramProjectStepService.updateStepStatus(
            programProject._id,
            "CANDIDATURE_PENDING_THRESHOLD",
            {
              eligibilityPercentage,
              pendingThreshold: true,
              submittedAt: new Date()
            }
          );
          logger.info(
            `Project ${programProject._id} pending threshold with ${eligibilityPercentage}% eligibility`
          );
        }
        
        logger.info(
          `Completed step initialization for program project ${programProject._id}`
        );
      } catch (stepError) {
        logger.error(
          `Error initializing steps for program project ${programProject._id}: ${stepError.message}`,
          { 
            error: stepError.stack,
            programId,
            programProjectId: programProject._id
          }
        );
        // Don't fail the entire application process if step initialization fails
      }

      // 12. Update program with user
      await candidaterRepository.updateProgramAddUser(programId, userId);

      // 13. Send confirmation email with eligibility percentage
      try {
        // Use user name from User model for participantName
        const participantName = user ? user.name : "Candidat";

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
        programProject: updatedProgramProject, // Return updated programProject object with initialIndex
        programProjectId: updatedProgramProject._id,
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
   * @param {Object} userOrganisation - UserOrganisation data
   * @returns {Array} - List of validation errors
   */
  validateEligibilityCriteria(criteria, formData, user, userOrganisation) {
    const errors = [];

    try {
      // Combine user and userOrganisation for value lookup
      const userOrgData = userOrganisation && typeof userOrganisation.toObject === 'function'
        ? userOrganisation.toObject()
        : userOrganisation || {};

      const userData = {
        ...user,
        ...userOrgData,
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
   * @param {Object} userOrganisation - UserOrganisation data
   * @returns {number} - Eligibility percentage (0-100)
   */
  calculateEligibilityPercentage(criteria, formData, user, userOrganisation) {
    try {
      // Combine user and userOrganisation data for evaluation
      const userData = {
        ...user,
        ...(userOrganisation && typeof userOrganisation.toObject === 'function'
            ? userOrganisation.toObject()
            : userOrganisation || {}),
        ...formData,
      };

      logger.info('=== ELIGIBILITY CALCULATION DEBUG ===');
      logger.info(`Total criteria: ${criteria.length}`);
      logger.info(`Form data received: ${JSON.stringify(formData)}`);
      logger.info(`User data keys: ${Object.keys(userData).join(', ')}`);

      // Only calculate on weighted criteria (with optionId)
      const weightedCriteria = criteria.filter(criterion => criterion.optionId);

      logger.info(`Weighted criteria count: ${weightedCriteria.length}`);

      // Log each criterion for debugging
      weightedCriteria.forEach((criterion, index) => {
        logger.info(`Criterion ${index + 1}:`);
        logger.info(`  - StandardField name: ${criterion.standardFieldId?.name}`);
        logger.info(`  - OptionId: ${criterion.optionId?._id || criterion.optionId}`);
        logger.info(`  - Option value (weight): ${criterion.optionId?.value}`);
        logger.info(`  - Validation rules: ${JSON.stringify(criterion.validationRules)}`);
      });

      // If no weighted criteria, return 0% (no scoring possible)
      if (weightedCriteria.length === 0) {
        logger.info('No weighted criteria found for percentage calculation');
        return 0;
      }

      // Calculate weighted percentage for weighted criteria only
      const groups = this.groupCriteriaByTarget(weightedCriteria);
      let maxPercentage = 0;

      // Calculate percentage for each group and take the maximum (alt_rank_candidates logic)
      Object.keys(groups).forEach((groupKey) => {
        const groupCriteria = groups[groupKey];

        if (groupCriteria.length === 0) {
          return; // Skip empty groups
        }

        let totalWeight = 0; // total possible points
        let earnedWeight = 0; // earned points

        groupCriteria.forEach((criterion) => {
          const fieldName = criterion.standardFieldId.name;
          const fieldValue = userData[fieldName];
          const weight = this.getFieldWeight(criterion); // Points for this criterion (e.g., 3)

          logger.info(`  Evaluating criterion for field "${fieldName}":`);
          logger.info(`    - Field value from userData: ${JSON.stringify(fieldValue)}`);
          logger.info(`    - Weight: ${weight}`);

          totalWeight += weight; // Add to total possible points

          // Check if criterion is satisfied (ALL rules must pass)
          let criterionPassed = true;
          criterion.validationRules.forEach((rule, ruleIndex) => {
            logger.info(`    - Rule ${ruleIndex + 1}: type=${rule.type}, value=${JSON.stringify(rule.value)}, values=${JSON.stringify(rule.values)}`);

            const ruleResult = this.evaluateRule(
              rule,
              fieldValue,
              criterion.standardFieldId.type
            );

            logger.info(`      Result: ${ruleResult}`);

            if (!ruleResult) {
              criterionPassed = false;
            }
          });

          // If criterion is satisfied, earn the points
          if (criterionPassed) {
            logger.info(`    ✓ Criterion PASSED - earned ${weight} points`);
            earnedWeight += weight; // Earn the points (e.g., +3 points)
          } else {
            logger.info(`    ✗ Criterion FAILED - no points earned`);
          }
        });

        // Calculate group percentage: (earned_points/total_points)*100
        const groupPercentage =
          totalWeight > 0 ? (earnedWeight / totalWeight) * 100 : 0;

        logger.info(`${groupKey} group: earned ${earnedWeight}/${totalWeight} points = ${groupPercentage.toFixed(2)}%`);

        // Take the maximum percentage across all groups
        if (groupPercentage > maxPercentage) {
          maxPercentage = groupPercentage;
        }
      });

      logger.info(`Final eligibility percentage: ${Math.round(maxPercentage)}%`);
      logger.info('=== END ELIGIBILITY CALCULATION ===\n');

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
   * @returns {number} - Weight value from option.value or 0 if no ponderation
   */
  getFieldWeight(criterion) {
    try {
      // If no optionId, this is an eligibility criterion (not weighted)
      if (!criterion.optionId) {
        return 0; // No weight for eligibility criteria
      }

      // Use the value from the populated optionId
      if (criterion.optionId.value !== undefined) {
        return criterion.optionId.value;
      }

      // Fallback to a default weight if optionId is populated but value is missing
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
    // Implicit required: any missing value fails the criterion
    if (value === undefined || value === null || value === "") {
      return false;
    }

    switch (rule.type) {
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

      case "BETWEEN":
        if (rule.values && rule.values.length === 2) {
          const minVal = parseFloat(rule.values[0]);
          const maxVal = parseFloat(rule.values[1]);
          const numVal = parseFloat(value);
          return numVal >= minVal && numVal <= maxVal;
        }
        return false;

      default:
        return false; // Unknown rule type should not pass
    }
  }
}

module.exports = new CandidaterService();
