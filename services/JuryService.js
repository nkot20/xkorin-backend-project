const JuryRepository = require("../repositories/JuryRepository");
const UserRepository = require("../repositories/UserRepository");
const ProgramJuryRepository = require("../repositories/ProgramJuryRepository");
const KeycloakService = require("./keycloakService");
const { JuryRoles } = require("../models/Jury");
const EmailService = require("./emailService");
const crypto = require("crypto");
const bcrypt = require("bcrypt");
const logger = require("../logger");
const Program = require("../models/Program");
const Usager = require("../models/Usager");
const Roles = require("../config/role");
const {
  JuryNotFoundError,
  JuryCreationFailedError,
  JuryAlreadyExistsError,
  JuryInvitationNotFoundError,
  JuryInvitationAlreadyAcceptedError,
  JuryRequiredFieldsMissingError,
  JuryPhoneAlreadyUsedError,
  JuryUserPhoneConflictError,
} = require("../exceptions/jury");
const JuryPresidentAlreadyExistsError = require("../exceptions/jury/JuryPresidentAlreadyExistsError");
const JuryRapporteurAlreadyExistsError = require("../exceptions/jury/JuryRapporteurAlreadyExistsError");

class JuryService {
  constructor() {
    this.programJuryRepository = new ProgramJuryRepository();
  }

  /**
   * Check if jury should have access based on program dates
   * @param {String} programId - The program ID
   * @returns {Promise<Boolean>} Whether jury should have access
   */
  async isJuryAccessValid(programId) {
    try {
      const program = await Program.findById(programId);
      if (!program) {
        return false;
      }

      const now = new Date();

      // If program has start and end dates, check if we're within the valid period
      if (program.startDate && program.endDate) {
        return now >= program.startDate && now <= program.endDate;
      }

      // If only start date is set, check if program has started
      if (program.startDate) {
        return now >= program.startDate;
      }

      // If no dates are set, consider access valid if program status is OPEN
      return program.status === "Open";
    } catch (error) {
      logger.error("Error checking jury access validity:", error);
      return false;
    }
  }

  /**
   * Generate temporary password for new users
   * @returns {String} Generated temporary password
   */
  generateTempPassword() {
    const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
    let password = "";
    for (let i = 0; i < 8; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }

  /**
   * Calculate expiration date based on program dates
   * @param {String} programId - The program ID
   * @returns {Promise<Date>} Calculated expiration date
   */
  async calculateExpirationDate(programId) {
    try {
      const program = await Program.findById(programId);
      if (!program) {
        // Default to 1 year from now if program not found
        const oneYearFromNow = new Date();
        oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);
        return oneYearFromNow;
      }

      const now = new Date();

      // If program has an end date and it's in the future, use it as expiration date
      if (program.endDate) {
        const programEndDate = new Date(program.endDate);
        if (programEndDate > now) {
          return programEndDate;
        } else {
          // Program end date is in the past, extend it by 1 year from now
          logger.warn(
            `Program ${programId} end date is in the past (${program.endDate}). Using 1 year from now instead.`
          );
          const oneYearFromNow = new Date();
          oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);
          return oneYearFromNow;
        }
      }

      // If program has a start date, add 1 year to it (but ensure it's not in the past)
      if (program.startDate) {
        const expirationDate = new Date(program.startDate);
        expirationDate.setFullYear(expirationDate.getFullYear() + 1);

        if (expirationDate > now) {
          return expirationDate;
        } else {
          // Calculated date is in the past, use 1 year from now
          const oneYearFromNow = new Date();
          oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);
          return oneYearFromNow;
        }
      }

      // Default to 1 year from now
      const oneYearFromNow = new Date();
      oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);
      return oneYearFromNow;
    } catch (error) {
      logger.error("Error calculating expiration date:", error);
      // Default fallback
      const oneYearFromNow = new Date();
      oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);
      return oneYearFromNow;
    }
  }

  /**
   * Validate role uniqueness constraints for a program
   * @param {String} programId - The program ID
   * @param {Array} rolesToAssign - Array of roles to assign
   * @throws {Error} If role uniqueness constraints are violated
   */
  async validateRoleUniqueness(programId, rolesToAssign) {
    try {
      // Get all active program juries for this program
      const existingProgramJuries =
        await this.programJuryRepository.findActiveByProgram(programId);

      // Count existing roles
      const existingRoles = {
        [JuryRoles.PRESIDENT]: 0,
        [JuryRoles.REPORTER]: 0,
      };

      existingProgramJuries.forEach((programJury) => {
        if (programJury.roles.includes(JuryRoles.PRESIDENT)) {
          existingRoles[JuryRoles.PRESIDENT]++;
        }
        if (programJury.roles.includes(JuryRoles.REPORTER)) {
          existingRoles[JuryRoles.REPORTER]++;
        }
      });

      // Check if adding new roles would violate uniqueness constraints
      if (rolesToAssign.includes(JuryRoles.PRESIDENT)) {
        if (existingRoles[JuryRoles.PRESIDENT] >= 1) {
          throw new JuryPresidentAlreadyExistsError();
        }
      }

      if (rolesToAssign.includes(JuryRoles.REPORTER)) {
        if (existingRoles[JuryRoles.REPORTER] >= 1) {
          throw new JuryRapporteurAlreadyExistsError();
        }
      }

      logger.info(`Role uniqueness validation passed for program ${programId}`);
    } catch (error) {
      logger.error("Error validating role uniqueness:", error);
      throw error;
    }
  }

  /**
   * Accept jury invitation
   * @param {String} token - The invitation token
   * @returns {Promise<Object>} The updated jury member
   */
  async acceptInvitation(token) {
    try {
      if (!token) {
        throw new Error("Invitation token is required");
      }

      const programJury =
        await this.programJuryRepository.findByInvitationToken(token);
      if (!programJury) {
        throw new JuryInvitationNotFoundError();
      }

      if (programJury.invitationAccepted) {
        throw new JuryInvitationAlreadyAcceptedError();
      }

      // Update user validation status
      await UserRepository.updateUser(programJury.juryId.userId._id, {
        isValided: true,
      });

      // Accept the invitation
      const updatedJury = await this.programJuryRepository.acceptInvitation(
        programJury._id
      );

      logger.info(`Jury invitation accepted: ${programJury._id}`);
      logger.info(`User validated: ${programJury.juryId.userId._id}`);

      // Return a clean response object
      const response = {
        juryId: updatedJury.juryId._id,
        user: {
          id: updatedJury.juryId.userId._id,
          name: updatedJury.juryId.userId.name,
          email: updatedJury.juryId.userId.email,
          status: updatedJury.juryId.userId.status,
          isValided: true, // Reflect the updated status
        },
        program: {
          id: updatedJury.programId._id,
          name: updatedJury.programId.name,
          code: updatedJury.programId.code,
          status: updatedJury.programId.status,
          startDate: updatedJury.programId.startDate,
          endDate: updatedJury.programId.endDate,
        },
        roles: updatedJury.roles,
        areaOfExpertise: updatedJury.juryId.areaOfExpertise,
        companyName: updatedJury.juryId.companyName,
        isActive: updatedJury.juryId.isActive,
        invitationAccepted: updatedJury.invitationAccepted,
        invitationAcceptedAt: updatedJury.invitationAcceptedAt,
        loginInfo: programJury.isNewUser
          ? {
              email: updatedJury.juryId.userId.email,
              message:
                "Use the temporary password received by email for your first login",
              requiresPasswordChange: true,
            }
          : {
              email: updatedJury.juryId.userId.email,
              message: "You can login with your usual credentials",
              requiresPasswordChange: false,
            },
      };

      return response;
    } catch (error) {
      logger.error("Error accepting invitation:", error);
      if (
        error instanceof JuryInvitationNotFoundError ||
        error instanceof JuryInvitationAlreadyAcceptedError
      ) {
        throw error;
      }
      throw error;
    }
  }

  /**
   * Add a jury member to a program
   * @param {Object} juryData - The jury data
   * @param {String} currentUserId - ID of the user adding the jury member
   * @returns {Promise<Object>} The created jury member
   */
  async addJuryMember(juryData, currentUserId) {
    let kcUser = null;
    let adminAccessToken = null;
    let newUser = null;
    let jury = null;
    let programJury = null;

    try {
      const {
        name,
        email,
        mobile_no,
        areaOfExpertise = "",
        companyName = "",
        roles = [JuryRoles.EVALUATOR],
        programId,
        language = "fr",
        expirationDate, // Optional: if not provided, will be calculated
      } = juryData;

      // Validate required fields
      if (!name || !email || !programId) {
        throw new JuryRequiredFieldsMissingError();
      }

      // Validate roles - ensure at least one role and all roles are valid
      const validRoles = roles.filter((role) =>
        Object.values(JuryRoles).includes(role)
      );
      if (validRoles.length === 0) {
        validRoles.push(JuryRoles.EVALUATOR); // Ensure at least EVALUATOR
      }

      // Check role uniqueness constraints for PRESIDENT and REPORTER
      await this.validateRoleUniqueness(programId, validRoles);

      // Check if phone number is already in use by another user
      if (mobile_no) {
        const existingUserWithPhone = await UserRepository.findByPhoneNumber(
          mobile_no
        );
        if (existingUserWithPhone) {
          throw new JuryPhoneAlreadyUsedError();
        }
      }

      const tempPassword = this.generateTempPassword();
      let user = await UserRepository.getUserByEmail(email);
      let isNewUser = false;

      // Step 1: Handle User creation/retrieval
      if (!user) {
        isNewUser = true;

        // 1.1: Create user in Keycloak first
        try {
          adminAccessToken = await KeycloakService.getAdminAccessToken();

          // Check if user already exists in Keycloak
          try {
            kcUser = await KeycloakService.findKeycloakUserByEmail(
              email,
              adminAccessToken
            );
            logger.info(`User already exists in Keycloak: ${email}`);
          } catch (userNotFoundError) {
            // User doesn't exist, create it with temporary password
            await KeycloakService.createUserTemporaryInKeycloak(
              email,
              tempPassword,
              adminAccessToken
            );
            kcUser = await KeycloakService.findKeycloakUserByEmail(
              email,
              adminAccessToken
            );
            logger.info(
              `New user created in Keycloak with temporary password: ${email}`
            );
          }
        } catch (keycloakError) {
          logger.error("Keycloak operation failed:", {
            email,
            error: keycloakError.message,
            stack: keycloakError.stack,
          });
          throw new Error(
            `Failed to handle user in Keycloak: ${keycloakError.message}`
          );
        }

        // 1.2: Create user in MongoDB
        const userData = {
          name,
          email: email.toLowerCase(),
          mobile_no,
          keycloakId: kcUser.id,
          status: "Active",
          role: [Roles.JURY], // Jury role ID
          isValided: false, // Not validated until they accept invitation
          alreadyLogin: false,
        };
        newUser = await UserRepository.createUser(userData);
        user = newUser;

        // 1.3: Assign jury role in Keycloak
        try {
          await KeycloakService.assignRolesToUser(
            kcUser.id,
            ["jury"],
            adminAccessToken
          );
          logger.info(`Jury role assigned in Keycloak for: ${email}`);
        } catch (roleError) {
          logger.warn(
            `Unable to assign jury role in Keycloak for ${email}:`,
            roleError.message
          );
        }

        logger.info(`New user created for jury: ${user._id}`);
      } else {
        // Check if user already exists with different phone number
        if (user.mobile_no && mobile_no && user.mobile_no !== mobile_no) {
          throw new JuryUserPhoneConflictError();
        }

        // Update mobile_no if it wasn't set before
        if (!user.mobile_no && mobile_no) {
          await UserRepository.updateUser(user._id, { mobile_no });
          user.mobile_no = mobile_no;
        }
      }

      // Step 2: Handle Jury creation/retrieval
      jury = await JuryRepository.findByUserId(user._id);
      if (!jury) {
        const juryData = {
          userId: user._id,
          areaOfExpertise,
          companyName,
          isActive: true,
        };
        jury = await JuryRepository.create(juryData);
        logger.info(`New jury created: ${jury._id}`);
      } else {
        // Update jury information if needed
        const updateData = {};
        if (areaOfExpertise && jury.areaOfExpertise !== areaOfExpertise) {
          updateData.areaOfExpertise = areaOfExpertise;
        }
        if (companyName && jury.companyName !== companyName) {
          updateData.companyName = companyName;
        }
        if (Object.keys(updateData).length > 0) {
          jury = await JuryRepository.update(jury._id, updateData);
          logger.info(`Jury updated: ${jury._id}`);
        }
      }

      // Step 3: Check if ProgramJury association already exists for this user and program
      const existingProgramJury =
        await this.programJuryRepository.findByUserAndProgram(
          user._id,
          programId
        );
      if (existingProgramJury) {
        throw new JuryAlreadyExistsError();
      }

      // Step 4: Calculate dates
      const activationDate = new Date();
      let finalExpirationDate;

      if (expirationDate) {
        const providedExpiration = new Date(expirationDate);
        // Check if provided expiration date is valid (after activation date)
        if (providedExpiration <= activationDate) {
          logger.warn(
            `Provided expiration date ${expirationDate} is in the past. Using calculated date instead.`
          );
          finalExpirationDate = await this.calculateExpirationDate(programId);
        } else {
          finalExpirationDate = providedExpiration;
        }
      } else {
        finalExpirationDate = await this.calculateExpirationDate(programId);
      }

      // Step 5: Create ProgramJury association
      const programJuryData = {
        juryId: jury._id,
        programId,
        roles: validRoles,
        expirationDate: finalExpirationDate,
        activationDate: activationDate,
        isActive: true,
      };

      programJury = await this.programJuryRepository.create(programJuryData);
      logger.info(`Program jury association created: ${programJury._id}`);

      // Step 6: Send invitation email
      logger.info(
        `Sending invitation email to ${
          user.email
        }: isNewUser=${isNewUser}, tempPassword=${
          isNewUser ? tempPassword : null
        }, hasPassword=${!!tempPassword}`
      );

      await this.sendInvitationEmail(
        {
          programJury,
          jury,
          user,
          isNewUser,
          tempPassword: isNewUser ? tempPassword : null,
        },
        language
      );

      return {
        programJury,
        jury,
        user,
        isNewUser,
        message: "Jury member added successfully and invitation sent",
      };
    } catch (error) {
      logger.error("Error adding jury member:", error);

      // Handle error by cleaning up partial data
      await this.handleJuryCreationError(error, {
        kcUser,
        adminAccessToken,
        newUser,
        jury,
        programJury,
        email: juryData.email,
      });

      // Re-throw specific exceptions without conversion
      if (
        error instanceof JuryAlreadyExistsError ||
        error instanceof JuryRequiredFieldsMissingError ||
        error instanceof JuryPhoneAlreadyUsedError ||
        error instanceof JuryUserPhoneConflictError ||
        error instanceof JuryPresidentAlreadyExistsError ||
        error instanceof JuryRapporteurAlreadyExistsError
      ) {
        throw error;
      }

      // Convert other errors to generic creation failed error
      throw new JuryCreationFailedError();
    }
  }

  /**
   * Send invitation email to jury member
   * @param {Object} data - Object containing programJury, jury, user, isNewUser, tempPassword
   * @param {String} language - The language code
   * @returns {Promise<void>}
   */
  async sendInvitationEmail(data, language = "fr") {
    try {
      const { programJury, jury, user, isNewUser, tempPassword } = data;

      logger.info(
        `sendInvitationEmail called with: userEmail=${
          user.email
        }, isNewUser=${isNewUser}, tempPassword=${tempPassword}, hasPassword=${!!tempPassword}`
      );

      // Get program details
      const program = await Program.findById(programJury.programId);
      if (!program) {
        throw new Error("Program not found");
      }

      // Generate invitation token for tracking
      const invitationToken = crypto.randomBytes(32).toString("hex");

      // Store invitation token in ProgramJury
      await this.programJuryRepository.update(programJury._id, {
        invitationToken,
        invitationSentAt: new Date(),
        isNewUser,
        tempPassword: isNewUser ? tempPassword : undefined,
      });

      // Create invitation link
      const invitationLink = `${process.env.FRONTEND_URL}/jury/invitation/${invitationToken}`;

      // Determine role display
      const roles = programJury.roles || [JuryRoles.EVALUATOR];
      let displayRole = "Evaluator";
      let fullRoleDescription = "Evaluator";

      // Build role description based on all roles
      const roleDescriptions = [];
      if (roles.includes(JuryRoles.PRESIDENT)) {
        roleDescriptions.push("President");
        displayRole = "President"; // Primary role for display
      }
      if (roles.includes(JuryRoles.REPORTER)) {
        roleDescriptions.push("Reporter");
        if (displayRole === "Evaluator") displayRole = "Reporter";
      }
      if (roles.includes(JuryRoles.EVALUATOR)) {
        roleDescriptions.push("Evaluator");
      }

      fullRoleDescription = roleDescriptions.join(" et ");

      // Build email subject and content based on language
      const subjects = {
        fr: `Invitation au Jury - ${program.name}`,
        en: `Jury Invitation - ${program.name}`,
      };

      const emailData = {
        to: user.email,
        subject: subjects[language] || subjects.fr,
        template: "jury-invitation",
        userName: user.name,
        programName: program.name,
        role: displayRole,
        fullRoleDescription,
        invitationLink,
        companyName: jury.companyName || "",
        areaOfExpertise: jury.areaOfExpertise || "",
        tempPassword: isNewUser ? tempPassword : null,
        isNewUser,
        language,
        expirationDate: programJury.expirationDate,
        loginEmail: user.email,
      };

      await EmailService.sendEmail(emailData);

      logger.info(
        `Invitation email sent to: ${user.email} with token: ${invitationToken}`
      );
    } catch (error) {
      logger.error("Error sending invitation email:", error);
      throw error;
    }
  }

  /**
   * Resend invitation to jury member
   * @param {String} programJuryId - The program jury ID (not jury ID)
   * @param {String} language - The language code
   * @returns {Promise<Object>} The updated program jury
   */
  async resendInvitation(programJuryId, language = "fr") {
    try {
      if (!programJuryId) {
        throw new Error("Program jury ID is required");
      }

      const programJury = await this.programJuryRepository.findById(
        programJuryId
      );
      if (!programJury) {
        throw new JuryNotFoundError();
      }

      if (programJury.invitationAccepted) {
        throw new JuryInvitationAlreadyAcceptedError();
      }

      // Generate new invitation token
      const invitationToken = crypto.randomBytes(32).toString("hex");

      const updatedProgramJury = await this.programJuryRepository.update(
        programJuryId,
        {
          invitationToken,
          invitationSentAt: new Date(),
        }
      );

      // Send invitation email
      await this.sendInvitationEmail(
        {
          programJury: updatedProgramJury,
          jury: updatedProgramJury.juryId,
          user: updatedProgramJury.juryId.userId,
          isNewUser: updatedProgramJury.isNewUser,
          tempPassword: updatedProgramJury.tempPassword,
        },
        language
      );

      logger.info(`Invitation resent to program jury: ${programJuryId}`);
      return updatedProgramJury;
    } catch (error) {
      logger.error("Error resending invitation:", error);
      if (
        error instanceof JuryNotFoundError ||
        error instanceof JuryInvitationAlreadyAcceptedError
      ) {
        throw error;
      }
      throw error;
    }
  }

  /**
   * Handle jury creation errors with cleanup
   * @param {Error} error - The error that occurred
   * @param {Object} resources - Resources to clean up
   */
  async handleJuryCreationError(
    error,
    { kcUser, adminAccessToken, newUser, jury, programJury, email }
  ) {
    logger.error("Error during jury creation, starting cleanup:", {
      error: error.message,
      email,
      hasKeycloakUser: !!kcUser,
      hasMongoUser: !!newUser,
      hasJury: !!jury,
      hasProgramJury: !!programJury,
      timestamp: new Date(),
    });

    // Cleanup in reverse order of creation
    if (programJury && programJury._id) {
      try {
        await this.programJuryRepository.delete(programJury._id);
        logger.info(`ProgramJury ${programJury._id} deleted following error`);
      } catch (deleteError) {
        logger.error("Error deleting ProgramJury:", {
          error: deleteError.message,
          programJuryId: programJury._id,
        });
      }
    }

    if (jury && jury._id) {
      try {
        await JuryRepository.delete(jury._id);
        logger.info(`Jury ${jury._id} deleted following error`);
      } catch (deleteError) {
        logger.error("Error deleting Jury:", {
          error: deleteError.message,
          juryId: jury._id,
        });
      }
    }

    if (newUser && newUser._id) {
      try {
        await UserRepository.deleteUser(newUser._id);
        logger.info(`MongoDB user ${newUser._id} deleted following error`);
      } catch (deleteError) {
        logger.error("Error deleting MongoDB user:", {
          error: deleteError.message,
          userId: newUser._id,
        });
      }
    }

    if (kcUser && kcUser.id && adminAccessToken) {
      try {
        await KeycloakService.deleteUserFromKeycloak(
          kcUser.id,
          adminAccessToken
        );
        logger.info(`Keycloak user ${kcUser.id} deleted following error`);
      } catch (deleteError) {
        logger.error("Error deleting Keycloak user:", {
          error: deleteError.message,
          keycloakId: kcUser.id,
        });
      }
    }
  }

  /**
   * Get all projects in selection step for a program (for jury evaluation)
   * @param {String} programId - Program ID
   * @param {String} language - Language code (fr/en)
   * @returns {Promise<Object>} Projects ready for jury selection
   */
  async getProjectsForSelection(programId, language = "fr") {
    try {
      logger.info(`Getting projects for selection in program: ${programId}`);

      // Determine language to use for activity sector
      const useEnglish = language && language.toLowerCase().includes("en");
      const langKey = useEnglish ? "en" : "fr";

      // 1. Validate program exists
      const program = await Program.findById(programId);
      if (!program) {
        throw new Error(`Program not found: ${programId}`);
      }

      // 2. Find the "Identification of the Beneficiaries" phase and selection step
      const Phase = require("../models/Phase");
      const Step = require("../models/Step");

      const identificationPhase = await Phase.findOne({
        name: { $regex: /identification.*beneficiaries/i },
      });

      if (!identificationPhase) {
        throw new Error("Identification phase not found");
      }

      const selectedStep = await Step.findOne({
        phaseId: identificationPhase._id,
        name: { $regex: /^selected$/i },
      });

      if (!selectedStep) {
        throw new Error("Selection step not found");
      }

      // 3. Find all ProgramProjects in selection step for this program
      const ProgramProject = require("../models/ProgramProject");
      const programProjects = await ProgramProject.find({
        programId: programId,
        phases_status: {
          $elemMatch: {
            phaseId: identificationPhase._id,
            status: "in progress",
            steps: {
              $elemMatch: {
                stepId: selectedStep._id,
                status: "in progress",
              },
            },
          },
        },
      }).populate([
        {
          path: "projectId",
          populate: {
            path: "usagerId",
            model: "usager",
            populate: {
              path: "user_id",
              model: "users",
              select: "name email mobile_no",
            },
          },
        },
      ]);

      logger.info(`Found ${programProjects.length} projects in selection step`);

      // 4. Enrich projects with detailed information
      const enrichedProjects = await Promise.all(
        programProjects.map(async (programProject) => {
          try {
            const project = programProject.projectId;

            if (!project) {
              logger.warn(
                `Project not found for ProgramProject ${programProject._id}`
              );
              return null;
            }

            // Get participant information
            const Participant = require("../models/Participant");
            let participant = null;
            let promoterInfo = null;

            if (
              project.usagerId &&
              project.usagerId.user_id &&
              project.usagerId.user_id.length > 0
            ) {
              const user = project.usagerId.user_id[0];
              participant = await Participant.findOne({
                email: user.email,
                programId: programId,
              });

              promoterInfo = {
                name: user.name,
                email: user.email,
                mobile: user.mobile_no,
                function: project.usagerId.function || "",
              };
            }

            // Get activity sector information
            const ActivitySector = require("../models/ActivitySector");
            let activitySector = null;
            if (project.activitySector) {
              activitySector = await ActivitySector.findById(
                project.activitySector
              );
            }

            // Extract indices and evaluation history
            const indices = {
              initial: programProject.initialIndex
                ? {
                    examId: programProject.initialIndex.examId,
                    score:
                      Math.round(programProject.initialIndex.score * 100) / 100,
                    calculatedAt: programProject.createdAt,
                  }
                : null,
              audited: programProject.auditedIndex
                ? {
                    examId: programProject.auditedIndex.examId,
                    score:
                      Math.round(programProject.auditedIndex.score * 100) / 100,
                  }
                : null,
              last: programProject.lastIndex
                ? {
                    examId: programProject.lastIndex.examId,
                    score:
                      Math.round(programProject.lastIndex.score * 100) / 100,
                  }
                : null,
              improvements: [],
            };

            // Calculate improvement if both initial and last exist
            if (indices.initial && indices.last) {
              const improvement = indices.last.score - indices.initial.score;
              indices.improvements.push({
                type: "initial_to_last",
                improvement: Math.round(improvement * 100) / 100,
                percentage:
                  indices.initial.score > 0
                    ? Math.round(
                        (improvement / indices.initial.score) * 10000
                      ) / 100
                    : 0,
              });
            }

            // Get current phase status
            const currentPhaseStatus = programProject.phases_status.find(
              (phase) =>
                phase.phaseId.toString() === identificationPhase._id.toString()
            );

            const currentStepStatus = currentPhaseStatus?.steps.find(
              (step) => step.stepId.toString() === selectedStep._id.toString()
            );

            return {
              programProjectId: programProject._id,
              project: {
                id: project._id,
                title: project.title,
                description: project.description,
                financingNeeds: project.financingNeeds,
                location: project.location,
                marketAvailability: project.marketAvailability,
                hasBusinessPlan: project.hasBusinessPlan,
                createdAt: project.createdAt,
                activitySector: activitySector
                  ? {
                      id: activitySector._id,
                      name: useEnglish
                        ? activitySector.ACTIVITY_SECTOR?.Title?.en ||
                          "Unspecified sector"
                        : activitySector.ACTIVITY_SECTOR?.Title?.fr ||
                          "Secteur non spécifié",
                      activities:
                        activitySector.ACTIVITY_SECTOR?.ACTIVITY?.map(
                          (activity) => ({
                            NAF: activity.NAF,
                            name: useEnglish
                              ? activity.activity?.en || ""
                              : activity.activity?.fr || "",
                          })
                        ) || [],
                    }
                  : null,
              },
              promoter: promoterInfo,
              participant: participant
                ? {
                    id: participant._id,
                    status: participant.status,
                    registeredAt: participant.registeredAt,
                    preselectedAt: participant.preselectedAt,
                    eligibilityPercentage: participant.eligibilityPercentage,
                  }
                : null,
              indices: indices,
              selectionStatus: {
                stepId: selectedStep._id,
                stepName: selectedStep.name,
                status: currentStepStatus?.status || "unknown",
                enteredSelectionAt:
                  currentStepStatus?.createdAt || programProject.updatedAt,
              },
              evaluationReadiness: {
                hasInitialIndex: !!indices.initial,
                hasLastIndex: !!indices.last,
                isReadyForEvaluation: !!(indices.initial || indices.last),
                confidenceScore:
                  indices.last?.score || indices.initial?.score || 0,
              },
            };
          } catch (error) {
            logger.error(
              `Error enriching project ${programProject._id}:`,
              error
            );
            return null;
          }
        })
      );

      // Filter out null results and sort by confidence score (descending)
      const validProjects = enrichedProjects
        .filter((project) => project !== null)
        .sort(
          (a, b) =>
            b.evaluationReadiness.confidenceScore -
            a.evaluationReadiness.confidenceScore
        );

      // Calculate statistics
      const statistics = {
        totalProjects: validProjects.length,
        averageConfidenceScore:
          validProjects.length > 0
            ? Math.round(
                (validProjects.reduce(
                  (sum, p) => sum + p.evaluationReadiness.confidenceScore,
                  0
                ) /
                  validProjects.length) *
                  100
              ) / 100
            : 0,
        projectsWithInitialIndex: validProjects.filter((p) => p.indices.initial)
          .length,
        projectsWithLastIndex: validProjects.filter((p) => p.indices.last)
          .length,
        projectsWithImprovement: validProjects.filter(
          (p) => p.indices.improvements.length > 0
        ).length,
        readyForEvaluation: validProjects.filter(
          (p) => p.evaluationReadiness.isReadyForEvaluation
        ).length,
        activitySectors: [
          ...new Set(
            validProjects
              .map((p) => p.project.activitySector?.name)
              .filter(Boolean)
          ),
        ],
      };

      return {
        success: true,
        program: {
          id: program._id,
          name: program.name,
          acronym: program.acronym,
          description: program.description,
        },
        selectionPhase: {
          phaseId: identificationPhase._id,
          phaseName: identificationPhase.name,
          stepId: selectedStep._id,
          stepName: selectedStep.name,
        },
        projects: validProjects,
        statistics: statistics,
        generatedAt: new Date(),
      };
    } catch (error) {
      logger.error("Error getting projects for selection:", error);
      throw error;
    }
  }

  /**
   * Calculate individual dimension score for a project
   * @param {String} dimensionId - The dimension (variable) ID
   * @param {String} examId - The exam ID
   * @returns {Promise<Number>} Dimension score
   */
  async calculateDimensionScore(dimensionId, examId) {
    try {
      const Answer = require("../models/Answer");
      const Question = require("../models/Question");
      const Option = require("../models/Option");

      // Get all questions for this dimension
      const dimensionQuestions = await Question.find({
        variableId: dimensionId,
        weighting: true,
      }).lean();

      if (dimensionQuestions.length === 0) {
        return 0;
      }

      const questionIds = dimensionQuestions.map((q) => q._id);

      // Get answers for this exam and these questions
      const answers = await Answer.find({
        examId: examId,
        questionId: { $in: questionIds },
      }).lean();

      if (answers.length === 0) {
        return 0;
      }

      // Get important options for these answers
      const optionIds = answers
        .map((answer) => answer.optionId)
        .filter(Boolean);
      const importantOptions = await Option.find({
        _id: { $in: optionIds },
        isItImportant: true,
      }).lean();

      const importantOptionIds = new Set(
        importantOptions.map((option) => option._id.toString())
      );

      // Filter important answers
      const importantAnswers = answers.filter(
        (answer) =>
          answer.optionId && importantOptionIds.has(answer.optionId.toString())
      );

      if (importantAnswers.length === 0) {
        return 0;
      }

      // Calculate dimension score
      const optionMap = new Map(
        importantOptions.map((option) => [option._id.toString(), option])
      );

      let totalScore = 0;
      let totalAnswers = 0;

      for (const answer of importantAnswers) {
        const option = optionMap.get(answer.optionId.toString());
        if (option) {
          totalScore += option.value;
          totalAnswers++;
        }
      }

      return totalAnswers > 0 ? totalScore / totalAnswers : 0;
    } catch (error) {
      logger.error(`Error calculating dimension score: ${error.message}`);
      return 0;
    }
  }

  /**
   * Get detailed information about a specific project for jury evaluation
   * @param {String} programId - Program ID
   * @param {String} projectId - Project ID
   * @param {String} language - Language code (fr/en)
   * @returns {Promise<Object>} Detailed project information for jury
   */
  async getProjectDetailForSelection(programId, projectId, language = "fr") {
    try {
      logger.info(
        `Getting project detail for jury: project ${projectId} in program ${programId}`
      );

      // Determine language to use for activity sector
      const useEnglish = language && language.toLowerCase().includes("en");

      // 1. Validate program exists and get its linked imprints
      const program = await Program.findById(programId).populate("imprintIds");
      if (!program) {
        throw new Error(`Program not found: ${programId}`);
      }

      // 2. Find the ProgramProject relationship
      const ProgramProject = require("../models/ProgramProject");
      const programProject = await ProgramProject.findOne({
        programId: programId,
        projectId: projectId,
      }).populate([
        {
          path: "projectId",
          populate: [
            {
              path: "activitySector",
              model: "ActivitySector",
            },
            {
              path: "usagerId",
              model: "usager",
              populate: {
                path: "user_id",
                model: "users",
                select:
                  "email mobile_no gender status isValided country_code user_address",
              },
            },
          ],
        },
      ]);

      if (!programProject) {
        throw new Error(`Project not found in this program: ${projectId}`);
      }

      const project = programProject.projectId;
      if (!project) {
        throw new Error(`Project details not found: ${projectId}`);
      }

      // 3. Find the current phase and step information
      const Phase = require("../models/Phase");
      const Step = require("../models/Step");

      const identificationPhase = await Phase.findOne({
        name: { $regex: /identification.*beneficiaries/i },
      });

      const selectedStep = await Step.findOne({
        phaseId: identificationPhase._id,
        name: { $regex: /^selected$/i },
      });

      // 4. Verify project is in selection step
      const isInSelectionStep = programProject.phases_status?.some(
        (phase) =>
          phase.phaseId.toString() === identificationPhase._id.toString() &&
          phase.status === "in progress" &&
          phase.steps?.some(
            (step) =>
              step.stepId.toString() === selectedStep._id.toString() &&
              step.status === "in progress"
          )
      );

      if (!isInSelectionStep) {
        throw new Error(`Project is not in selection step`);
      }

      // 5. Get detailed user and usager information (except name)
      let userInfo = null;
      let usagerInfo = null;
      let participantInfo = null;

      if (project.usagerId) {
        // Usager information
        usagerInfo = {
          id: project.usagerId._id,
          matrimonialStatus: project.usagerId.matrimonial_status,
          levelOfEducation: project.usagerId.level_of_education,
          mobile: project.usagerId.mobile_no,
          birthdate: project.usagerId.birthdate,
          gender: project.usagerId.gender,
          function: project.usagerId.function,
          createdDate: project.usagerId.created_date,
          updatedDate: project.usagerId.updated_date,
        };

        // User information (except name)
        if (project.usagerId.user_id && project.usagerId.user_id.length > 0) {
          const user = project.usagerId.user_id[0];
          userInfo = {
            id: user._id,
            email: user.email,
            mobile: user.mobile_no,
            countryCode: user.country_code,
            gender: user.gender,
            address: user.user_address,
            status: user.status,
            isValided: user.isValided,
          };

          // Get participant information
          const Participant = require("../models/Participant");
          const participant = await Participant.findOne({
            email: user.email,
            programId: programId,
          }).select("status registeredAt preselectedAt eligibilityPercentage");

          if (participant) {
            participantInfo = {
              id: participant._id,
              status: participant.status,
              registeredAt: participant.registeredAt,
              preselectedAt: participant.preselectedAt,
              eligibilityPercentage: participant.eligibilityPercentage,
            };
          }
        }
      }

      // 6. Get detailed evaluation data with imprints and dimensions (OPTIMIZED)
      let detailedEvaluation = null;

      if (
        programProject.initialIndex &&
        program.imprintIds &&
        program.imprintIds.length > 0
      ) {
        try {
          // Only process imprints linked to this program
          const Variable = require("../models/Variable");
          const dimensionsData = [];

          // Process only the program's linked imprints
          for (const imprint of program.imprintIds) {
            // Get dimensions (variables without parent) for this specific imprint
            const dimensions = await Variable.find({
              imprintId: imprint._id,
              parent: { $exists: false },
            }).select("name definition");

            // Calculate individual dimension scores
            const dimensionScores = [];

            for (const dimension of dimensions) {
              try {
                const dimensionScore = await this.calculateDimensionScore(
                  dimension._id,
                  programProject.initialIndex.examId
                );

                dimensionScores.push({
                  id: dimension._id,
                  name: dimension.name,
                  definition: dimension.definition,
                  score: dimensionScore,
                });
              } catch (dimError) {
                logger.warn(
                  `Could not calculate dimension score for ${dimension._id}: ${dimError.message}`
                );
                dimensionScores.push({
                  id: dimension._id,
                  name: dimension.name,
                  definition: dimension.definition,
                  score: 0,
                });
              }
            }

            // Calculate imprint score as average of its dimensions
            const imprintScore =
              dimensionScores.length > 0
                ? dimensionScores.reduce((sum, dim) => sum + dim.score, 0) /
                  dimensionScores.length
                : 0;

            dimensionsData.push({
              imprintId: imprint._id,
              imprintName: imprint.name,
              imprintScore: imprintScore,
              dimensions: dimensionScores,
            });
          }

          // Calculate global score as average of all imprint scores
          const globalScore =
            dimensionsData.length > 0
              ? dimensionsData.reduce((sum, imp) => sum + imp.imprintScore, 0) /
                dimensionsData.length
              : programProject.initialIndex.score;

          detailedEvaluation = {
            examId: programProject.initialIndex.examId,
            globalScore: globalScore,
            imprints: dimensionsData,
            calculatedAt: programProject.createdAt,
          };
        } catch (evalError) {
          logger.warn(
            `Could not get detailed evaluation for project ${projectId}: ${evalError.message}`
          );
          detailedEvaluation = {
            examId: programProject.initialIndex.examId,
            globalScore: programProject.initialIndex.score,
            imprints: [],
            calculatedAt: programProject.createdAt,
          };
        }
      }

      // 7. Extract indices and evaluation history
      const indices = {
        initial: programProject.initialIndex
          ? {
              examId: programProject.initialIndex.examId,
              score: programProject.initialIndex.score,
              calculatedAt: programProject.createdAt,
            }
          : null,
        audited: programProject.auditedIndex
          ? {
              examId: programProject.auditedIndex.examId,
              score: programProject.auditedIndex.score,
            }
          : null,
        last: programProject.lastIndex
          ? {
              examId: programProject.lastIndex.examId,
              score: programProject.lastIndex.score,
            }
          : null,
        improvements: [],
      };

      // Calculate improvements
      if (indices.initial && indices.last) {
        const improvement = indices.last.score - indices.initial.score;
        indices.improvements.push({
          type: "initial_to_last",
          improvement: improvement,
          percentage:
            indices.initial.score > 0
              ? (improvement / indices.initial.score) * 100
              : 0,
        });
      }

      // 8. Get current phase/step status
      const currentPhaseStatus = programProject.phases_status.find(
        (phase) =>
          phase.phaseId.toString() === identificationPhase._id.toString()
      );

      const currentStepStatus = currentPhaseStatus?.steps.find(
        (step) => step.stepId.toString() === selectedStep._id.toString()
      );

      // 9. Get audit trail if available
      const auditTrail =
        programProject.audits?.map((audit) => ({
          examId: audit.examId,
          score: audit.score,
          auditedAt: audit.createdAt,
        })) || [];

      // 10. Build comprehensive project detail
      const projectDetail = {
        programProjectId: programProject._id,
        program: {
          id: program._id,
          name: program.name,
          acronym: program.acronym,
          description: program.description,
        },
        project: {
          id: project._id,
          title: project.title,
          description: project.description,
          financingNeeds: project.financingNeeds,
          location: project.location,
          marketAvailability: project.marketAvailability,
          hasBusinessPlan: project.hasBusinessPlan,
          createdAt: project.createdAt,
          updatedAt: project.updatedAt,
          activitySector: project.activitySector
            ? {
                id: project.activitySector._id,
                name: useEnglish
                  ? project.activitySector.ACTIVITY_SECTOR?.Title?.en ||
                    "Unspecified sector"
                  : project.activitySector.ACTIVITY_SECTOR?.Title?.fr ||
                    "Secteur non spécifié",
                activities:
                  project.activitySector.ACTIVITY_SECTOR?.ACTIVITY?.map(
                    (activity) => ({
                      NAF: activity.NAF,
                      name: useEnglish
                        ? activity.activity?.en || ""
                        : activity.activity?.fr || "",
                    })
                  ) || [],
              }
            : null,
        },
        user: userInfo,
        usager: usagerInfo,
        evaluation: {
          indices: indices,
          detailedEvaluation: detailedEvaluation,
          auditTrail: auditTrail,
          confidenceScore: indices.last?.score || indices.initial?.score || 0,
          hasBeenAudited: !!programProject.auditedIndex,
          totalEvaluations:
            auditTrail.length +
            (indices.initial ? 1 : 0) +
            (indices.last ? 1 : 0),
        },
        selectionStatus: {
          phaseId: identificationPhase._id,
          phaseName: identificationPhase.name,
          stepId: selectedStep._id,
          stepName: selectedStep.name,
          status: currentStepStatus?.status || "unknown",
          enteredSelectionAt:
            currentStepStatus?.createdAt || programProject.updatedAt,
        },
        participantStatus: participantInfo,
        metadata: {
          submissionDate: programProject.createdAt,
          lastUpdateDate: programProject.updatedAt,
          dataGeneratedAt: new Date(),
        },
      };

      return {
        success: true,
        data: projectDetail,
      };
    } catch (error) {
      logger.error("Error getting project detail for selection:", error);
      throw error;
    }
  }

  /**
   * Get assessment criteria options
   * @param {String} language - Language code (fr/en)
   * @returns {Promise<Array>} Assessment criteria options
   */
  async getAssessmentCriteriaOptions(language = "fr") {
    try {
      const Option = require("../models/Option");
      const { OptionType } = require("../utils/enum");

      const useEnglish = language && language.toLowerCase().includes("en");

      const assessmentOptions = await Option.find({
        type: OptionType.ASSESSMENT_CRITERIA,
      }).lean();

      const formattedOptions = assessmentOptions.map((option) => ({
        id: option._id,
        value: option.value,
        label: useEnglish ? option.en : option.fr,
        isImportant: option.isItImportant,
        position: option.position,
        type: option.type,
      }));

      return {
        success: true,
        data: formattedOptions,
        totalCount: formattedOptions.length,
      };
    } catch (error) {
      logger.error("Error getting assessment criteria options:", error);
      throw error;
    }
  }

  /**
   * Get programs for a specific jury member
   * @param {String} juryId - The jury member ID
   * @returns {Promise<Array>} List of programs with jury details
   */
  async getProgramsForJury(juryId) {
    try {
      if (!juryId) {
        throw new Error("Jury ID is required");
      }

      // Find all program-jury relationships for this jury
      const programJuries = await this.programJuryRepository.findByJuryId(
        juryId
      );

      if (!programJuries || programJuries.length === 0) {
        return [];
      }

      // Format the response with program details and jury status
      const programs = programJuries.map((programJury) => ({
        program: {
          id: programJury.programId._id,
          name: programJury.programId.name,
          code: programJury.programId.code,
          status: programJury.programId.status,
          startDate: programJury.programId.startDate,
          endDate: programJury.programId.endDate,
          description: programJury.programId.description,
          amount: programJury.programId.amount,
          numberOfParticipants: programJury.programId.numberOfParticipants,
        },
        juryDetails: {
          roles: programJury.roles,
          primaryRole: programJury.primaryRole,
          isActive: programJury.isActive,
          isAccessValid: programJury.isAccessValid,
          isExpired: programJury.isExpired,
          activationDate: programJury.activationDate,
          expirationDate: programJury.expirationDate,
          invitationAccepted: programJury.invitationAccepted,
          invitationAcceptedAt: programJury.invitationAcceptedAt,
          invitationSentAt: programJury.invitationSentAt,
        },
        institution: programJury.programId.institutionId
          ? {
              id: programJury.programId.institutionId,
            }
          : null,
      }));

      logger.info(`Retrieved ${programs.length} programs for jury ${juryId}`);
      return programs;
    } catch (error) {
      logger.error("Error getting programs for jury:", error);
      throw error;
    }
  }

  /**
   * Get all jury member for a specific program
   * @param {String} programId - The program ID
   * @param {Boolean} activeOnly - Whether to return only active jury member
   * @returns {Promise<Array>} List of jury member with their details
   */
  async getJuryMembersByProgram(programId, activeOnly = true) {
    try {
      if (!programId) {
        throw new Error("Program ID is required");
      }

      logger.info(
        `Getting jury member for program: ${programId}, activeOnly: ${activeOnly}`
      );

      // Find all program-jury relationships for this program
      const programJuries = activeOnly
        ? await this.programJuryRepository.findActiveByProgram(programId)
        : await this.programJuryRepository.findByProgram(programId);

      if (!programJuries || programJuries.length === 0) {
        logger.info(`No jury member found for program ${programId}`);
        return [];
      }

      // Format the response with jury member details
      const juryMembers = programJuries.map((programJury) => ({
        programJuryId: programJury._id,
        jury: {
          id: programJury.juryId._id,
          areaOfExpertise: programJury.juryId.areaOfExpertise,
          companyName: programJury.juryId.companyName,
          isActive: programJury.juryId.isActive,
        },
        user: programJury.juryId.userId
          ? {
              id: programJury.juryId.userId._id,
              name: programJury.juryId.userId.name,
              email: programJury.juryId.userId.email,
              mobile: programJury.juryId.userId.mobile_no,
              status: programJury.juryId.userId.status,
              isValided: programJury.juryId.userId.isValided,
            }
          : null,
        programAccess: {
          roles: programJury.roles,
          primaryRole: programJury.primaryRole,
          isActive: programJury.isActive,
          isAccessValid: programJury.isAccessValid,
          isExpired: programJury.isExpired,
          activationDate: programJury.activationDate,
          expirationDate: programJury.expirationDate,
          invitationAccepted: programJury.invitationAccepted,
          invitationAcceptedAt: programJury.invitationAcceptedAt,
          invitationSentAt: programJury.invitationSentAt,
        },
        metadata: {
          createdAt: programJury.createdAt,
          updatedAt: programJury.updatedAt,
        },
      }));

      // Sort by invitation acceptance status and primary role
      const sortedJuryMembers = juryMembers.sort((a, b) => {
        // First, sort by invitation acceptance (accepted first)
        if (
          a.programAccess.invitationAccepted !==
          b.programAccess.invitationAccepted
        ) {
          return (
            b.programAccess.invitationAccepted -
            a.programAccess.invitationAccepted
          );
        }

        // Then by role priority (President > Reporter > Evaluator)
        const roleOrder = { PRESIDENT: 3, REPORTER: 2, EVALUATOR: 1 };
        const aRoleValue = roleOrder[a.programAccess.primaryRole] || 0;
        const bRoleValue = roleOrder[b.programAccess.primaryRole] || 0;

        if (aRoleValue !== bRoleValue) {
          return bRoleValue - aRoleValue;
        }

        // Finally by name if available
        if (a.user?.name && b.user?.name) {
          return a.user.name.localeCompare(b.user.name);
        }

        return 0;
      });

      logger.info(
        `Retrieved ${sortedJuryMembers.length} jury member for program ${programId}`
      );
      return sortedJuryMembers;
    } catch (error) {
      logger.error("Error getting jury member by program:", error);
      throw error;
    }
  }
}

module.exports = new JuryService();
