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
const Roles = require("../config/role");
const {
  JuryNotFoundError,
  JuryCreationFailedError,
  JuryAlreadyExistsError,
  JuryInvitationNotFoundError,
  JuryInvitationAlreadyAcceptedError,
} = require("../exceptions/jury");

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
        [JuryRoles.RAPPORTEUR]: 0,
      };

      existingProgramJuries.forEach((programJury) => {
        if (programJury.roles.includes(JuryRoles.PRESIDENT)) {
          existingRoles[JuryRoles.PRESIDENT]++;
        }
        if (programJury.roles.includes(JuryRoles.RAPPORTEUR)) {
          existingRoles[JuryRoles.RAPPORTEUR]++;
        }
      });

      // Check if adding new roles would violate uniqueness constraints
      if (rolesToAssign.includes(JuryRoles.PRESIDENT)) {
        if (existingRoles[JuryRoles.PRESIDENT] >= 1) {
          throw new Error(
            "Ce programme a déjà un PRESIDENT. Un seul PRESIDENT est autorisé par programme."
          );
        }
      }

      if (rolesToAssign.includes(JuryRoles.RAPPORTEUR)) {
        if (existingRoles[JuryRoles.RAPPORTEUR] >= 1) {
          throw new Error(
            "Ce programme a déjà un RAPPORTEUR. Un seul RAPPORTEUR est autorisé par programme."
          );
        }
      }

      logger.info(`Role uniqueness validation passed for program ${programId}`);
    } catch (error) {
      logger.error("Error validating role uniqueness:", error);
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
        roles = [JuryRoles.EVALUATEUR],
        programId,
        language = "fr",
        expirationDate, // Optional: if not provided, will be calculated
      } = juryData;

      // Validate required fields
      if (!name || !email || !programId) {
        throw new Error("Name, email, and program ID are required");
      }

      // Validate roles - ensure at least one role and all roles are valid
      const validRoles = roles.filter((role) =>
        Object.values(JuryRoles).includes(role)
      );
      if (validRoles.length === 0) {
        validRoles.push(JuryRoles.EVALUATEUR); // Ensure at least evaluateur
      }

      // Check role uniqueness constraints for PRESIDENT and RAPPORTEUR
      await this.validateRoleUniqueness(programId, validRoles);

      // Check if phone number is already in use by another user
      if (mobile_no) {
        const existingUserWithPhone = await UserRepository.findByPhoneNumber(
          mobile_no
        );
        if (existingUserWithPhone) {
          throw new Error(
            "This phone number is already in use by another user"
          );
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
          throw new Error("User already exists with a different phone number");
        }

        // Update mobile_no if it wasn't set before
        if (!user.mobile_no && mobile_no) {
          await UserRepository.updateUserById(user._id, { mobile_no });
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

      if (error instanceof JuryAlreadyExistsError) {
        throw error;
      }
      if (error.message.includes("phone number")) {
        throw error;
      }
      throw new JuryCreationFailedError();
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
   * Get all jury members for a program
   * @param {String} programId - The program ID
   * @returns {Promise<Object>} Object containing jury members and statistics
   */
  async getJuryMembersByProgram(programId) {
    try {
      if (!programId) {
        throw new Error("Program ID is required");
      }

      const programJuries = await this.programJuryRepository.findByProgramId(
        programId
      );
      const stats = await this.programJuryRepository.getStats(programId);

      return {
        juryMembers: programJuries,
        statistics: stats,
      };
    } catch (error) {
      logger.error("Error getting jury members:", error);
      throw error;
    }
  }

  /**
   * Update a jury member
   * @param {String} juryId - The jury ID
   * @param {Object} updateData - The update data
   * @returns {Promise<Object>} The updated jury member
   */
  async updateJuryMember(juryId, updateData) {
    try {
      if (!juryId) {
        throw new Error("Jury ID is required");
      }

      const existingJury = await JuryRepository.findById(juryId);
      if (!existingJury) {
        throw new JuryNotFoundError();
      }

      // Update user data if provided
      if (updateData.name || updateData.email || updateData.phoneNumber) {
        const userUpdateData = {};
        if (updateData.name) userUpdateData.name = updateData.name;
        if (updateData.email) userUpdateData.email = updateData.email;
        if (updateData.phoneNumber)
          userUpdateData.mobile_no = updateData.phoneNumber;

        await UserRepository.updateUserById(
          existingJury.userId._id || existingJury.userId,
          userUpdateData
        );
      }

      // Update jury-specific data
      const juryUpdateData = {};
      if (updateData.areaOfExpertise)
        juryUpdateData.areaOfExpertise = updateData.areaOfExpertise;
      if (updateData.companyName)
        juryUpdateData.companyName = updateData.companyName;
      if (updateData.phoneNumber)
        juryUpdateData.phoneNumber = updateData.phoneNumber;
      if (updateData.isActive !== undefined)
        juryUpdateData.isActive = updateData.isActive;

      const updatedJury = await JuryRepository.update(juryId, juryUpdateData);

      logger.info(`Jury member updated successfully: ${juryId}`);
      return updatedJury;
    } catch (error) {
      logger.error("Error updating jury member:", error);
      if (error instanceof JuryNotFoundError) {
        throw error;
      }
      throw error;
    }
  }

  /**
   * Update program jury roles with validation
   * @param {String} programJuryId - The program jury ID
   * @param {Array} newRoles - Array of new roles
   * @returns {Promise<Object>} The updated program jury
   */
  async updateProgramJuryRoles(programJuryId, newRoles) {
    try {
      if (!programJuryId) {
        throw new Error("Program jury ID is required");
      }

      // Find the existing program jury
      const existingProgramJury = await this.programJuryRepository.findById(
        programJuryId
      );
      if (!existingProgramJury) {
        throw new Error("Program jury not found");
      }

      // Validate roles
      const validRoles = newRoles.filter((role) =>
        Object.values(JuryRoles).includes(role)
      );
      if (validRoles.length === 0) {
        validRoles.push(JuryRoles.EVALUATEUR); // Ensure at least evaluateur
      }

      // Check role uniqueness constraints (excluding current program jury)
      await this.validateRoleUniquenessForUpdate(
        existingProgramJury.programId,
        validRoles,
        programJuryId
      );

      // Update the program jury
      const updatedProgramJury = await this.programJuryRepository.update(
        programJuryId,
        { roles: validRoles }
      );

      logger.info(`Program jury roles updated successfully: ${programJuryId}`);
      return updatedProgramJury;
    } catch (error) {
      logger.error("Error updating program jury roles:", error);
      throw error;
    }
  }

  /**
   * Validate role uniqueness for update (excluding current program jury)
   * @param {String} programId - The program ID
   * @param {Array} rolesToAssign - Array of roles to assign
   * @param {String} excludeProgramJuryId - Program jury ID to exclude from validation
   * @throws {Error} If role uniqueness constraints are violated
   */
  async validateRoleUniquenessForUpdate(
    programId,
    rolesToAssign,
    excludeProgramJuryId
  ) {
    try {
      // Get all active program juries for this program (excluding current one)
      const existingProgramJuries =
        await this.programJuryRepository.findActiveByProgram(programId);
      const filteredProgramJuries = existingProgramJuries.filter(
        (pj) => pj._id.toString() !== excludeProgramJuryId.toString()
      );

      // Count existing roles
      const existingRoles = {
        [JuryRoles.PRESIDENT]: 0,
        [JuryRoles.RAPPORTEUR]: 0,
      };

      filteredProgramJuries.forEach((programJury) => {
        if (programJury.roles.includes(JuryRoles.PRESIDENT)) {
          existingRoles[JuryRoles.PRESIDENT]++;
        }
        if (programJury.roles.includes(JuryRoles.RAPPORTEUR)) {
          existingRoles[JuryRoles.RAPPORTEUR]++;
        }
      });

      // Check if adding new roles would violate uniqueness constraints
      if (rolesToAssign.includes(JuryRoles.PRESIDENT)) {
        if (existingRoles[JuryRoles.PRESIDENT] >= 1) {
          throw new Error(
            "Ce programme a déjà un PRESIDENT. Un seul PRESIDENT est autorisé par programme."
          );
        }
      }

      if (rolesToAssign.includes(JuryRoles.RAPPORTEUR)) {
        if (existingRoles[JuryRoles.RAPPORTEUR] >= 1) {
          throw new Error(
            "Ce programme a déjà un RAPPORTEUR. Un seul RAPPORTEUR est autorisé par programme."
          );
        }
      }

      logger.info(
        `Role uniqueness validation for update passed for program ${programId}`
      );
    } catch (error) {
      logger.error("Error validating role uniqueness for update:", error);
      throw error;
    }
  }

  /**
   * Remove a jury member
   * @param {String} juryId - The jury ID
   * @returns {Promise<Object>} The deletion result
   */
  async removeJuryMember(juryId) {
    try {
      if (!juryId) {
        throw new Error("Jury ID is required");
      }

      const existingJury = await JuryRepository.findById(juryId);
      if (!existingJury) {
        throw new JuryNotFoundError();
      }

      const result = await JuryRepository.delete(juryId);

      logger.info(`Jury member removed successfully: ${juryId}`);
      return result;
    } catch (error) {
      logger.error("Error removing jury member:", error);
      if (error instanceof JuryNotFoundError) {
        throw error;
      }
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

      // Simply accept the invitation - no password handling here
      const updatedJury = await this.programJuryRepository.acceptInvitation(
        programJury._id
      );

      logger.info(`Jury invitation accepted: ${programJury._id}`);

      // Return a clean response object
      const response = {
        juryId: updatedJury.juryId._id,
        user: {
          id: updatedJury.juryId.userId._id,
          name: updatedJury.juryId.userId.name,
          email: updatedJury.juryId.userId.email,
          status: updatedJury.juryId.userId.status,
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
                "Utilisez le mot de passe temporaire reçu par email pour votre première connexion",
              requiresPasswordChange: true,
            }
          : {
              email: updatedJury.juryId.userId.email,
              message:
                "Vous pouvez vous connecter avec vos identifiants habituels",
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
      const roles = programJury.roles || [JuryRoles.EVALUATEUR];
      let displayRole = "Evaluateur";
      let fullRoleDescription = "Evaluateur";

      // Build role description based on all roles
      const roleDescriptions = [];
      if (roles.includes(JuryRoles.PRESIDENT)) {
        roleDescriptions.push("Président");
        displayRole = "Président"; // Primary role for display
      }
      if (roles.includes(JuryRoles.RAPPORTEUR)) {
        roleDescriptions.push("Rapporteur");
        if (displayRole === "Evaluateur") displayRole = "Rapporteur";
      }
      if (roles.includes(JuryRoles.EVALUATEUR)) {
        roleDescriptions.push("Evaluateur");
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
   * Get jury member by ID
   * @param {String} juryId - The jury ID
   * @returns {Promise<Object>} The jury member
   */
  async getJuryMemberById(juryId) {
    try {
      if (!juryId) {
        throw new Error("Jury ID is required");
      }

      const juryMember = await JuryRepository.findById(juryId);
      if (!juryMember) {
        throw new JuryNotFoundError();
      }

      return juryMember;
    } catch (error) {
      logger.error("Error getting jury member:", error);
      if (error instanceof JuryNotFoundError) {
        throw error;
      }
      throw error;
    }
  }

  /**
   * Get active jury members for a program with date validation
   * @param {String} programId - The program ID
   * @returns {Promise<Array>} Array of active jury members
   */
  async getActiveJuryMembers(programId) {
    try {
      if (!programId) {
        throw new Error("Program ID is required");
      }

      // Get active program juries (this method already checks dates)
      const activeMembers =
        await this.programJuryRepository.getActiveForProgram(programId);

      return activeMembers;
    } catch (error) {
      logger.error("Error getting active jury members:", error);
      throw error;
    }
  }

  /**
   * Get jury members by role with date validation
   * @param {String} programId - The program ID
   * @param {String} role - The role to filter by
   * @returns {Promise<Array>} Array of jury members with specified role
   */
  async getJuryMembersByRole(programId, role) {
    try {
      if (!programId || !role) {
        throw new Error("Program ID and role are required");
      }

      if (!Object.values(JuryRoles).includes(role)) {
        throw new Error("Invalid role provided");
      }

      const juryMembers = await this.programJuryRepository.getByProgramAndRole(
        programId,
        role
      );
      return juryMembers;
    } catch (error) {
      logger.error("Error getting jury members by role:", error);
      throw error;
    }
  }

  /**
   * Deactivate all jury members for a program
   * @param {String} programId - The program ID
   * @returns {Promise<Object>} The update result
   */
  async deactivateJuryForProgram(programId) {
    try {
      if (!programId) {
        throw new Error("Program ID is required");
      }

      const result = await this.programJuryRepository.deactivateByProgram(
        programId
      );

      logger.info(`Jury deactivated for program: ${programId}`);
      return result;
    } catch (error) {
      logger.error("Error deactivating jury:", error);
      throw error;
    }
  }

  /**
   * Auto-deactivate jury members for expired programs
   * @param {String} programId - The program ID (optional, if not provided, checks all programs)
   * @returns {Promise<Object>} The deactivation result
   */
  async autoDeactivateExpiredJury(programId = null) {
    try {
      let programs;

      if (programId) {
        const program = await Program.findById(programId);
        programs = program ? [program] : [];
      } else {
        // Get all programs that have ended
        const now = new Date();
        programs = await Program.find({
          endDate: { $lt: now },
          status: { $ne: "Closed" },
        });
      }

      let totalDeactivated = 0;

      for (const program of programs) {
        const result = await JuryRepository.deactivateByProgram(program._id);
        totalDeactivated += result.modifiedCount || 0;

        logger.info(
          `Auto-deactivated jury for expired program: ${program._id}`
        );
      }

      return {
        programsProcessed: programs.length,
        juryMembersDeactivated: totalDeactivated,
      };
    } catch (error) {
      logger.error("Error auto-deactivating expired jury:", error);
      throw error;
    }
  }

  /**
   * Get invitation details by token
   * @param {String} token - The invitation token
   * @returns {Promise<Object>} The invitation details
   */
  async getInvitationDetails(token) {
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

      // Return safe invitation details
      return {
        userName: programJury.juryId.userId.name,
        userEmail: programJury.juryId.userId.email,
        programName: programJury.programId.name,
        programCode: programJury.programId.code,
        roles: programJury.roles,
        companyName: programJury.juryId.companyName,
        areaOfExpertise: programJury.juryId.areaOfExpertise,
        invitationSentAt: programJury.invitationSentAt,
        isNewUser: programJury.isNewUser,
        requiresPasswordSetup:
          programJury.isNewUser && programJury.tempPassword,
        expirationDate: programJury.expirationDate,
        activationDate: programJury.activationDate,
      };
    } catch (error) {
      logger.error("Error getting invitation details:", error);
      if (
        error instanceof JuryInvitationNotFoundError ||
        error instanceof JuryInvitationAlreadyAcceptedError
      ) {
        throw error;
      }
      throw error;
    }
  }
}

module.exports = new JuryService();
