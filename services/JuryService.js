const JuryRepository = require("../repositories/JuryRepository");
const UserRepository = require("../repositories/UserRepository");
const { JuryRoles } = require("../models/Jury");
const EmailService = require("./emailService");
const crypto = require("crypto");
const logger = require("../logger");
const Program = require("../models/Program");
const {
  JuryNotFoundError,
  JuryCreationFailedError,
  JuryAlreadyExistsError,
  JuryInvitationNotFoundError,
  JuryInvitationAlreadyAcceptedError,
} = require("../exceptions/jury");

class JuryService {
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
   * Add a jury member to a program
   * @param {Object} juryData - The jury data
   * @param {String} currentUserId - ID of the user adding the jury member
   * @returns {Promise<Object>} The created jury member
   */
  async addJuryMember(juryData, currentUserId) {
    try {
      const {
        name,
        email,
        phoneNumber,
        areaOfExpertise,
        companyName,
        roles = [JuryRoles.EVALUATEUR],
        programId,
        language = "fr",
      } = juryData;

      // Validate required fields
      if (!name || !email || !programId) {
        throw new Error("Name, email, and program ID are required");
      }

      // Validate roles
      const validRoles = roles.filter((role) =>
        Object.values(JuryRoles).includes(role)
      );
      if (validRoles.length === 0) {
        validRoles.push(JuryRoles.EVALUATEUR); // Ensure at least evaluateur
      }

      // Check if phone number is already in use
      if (phoneNumber) {
        const existingUserWithPhone = await UserRepository.findByPhoneNumber(
          phoneNumber
        );
        if (existingUserWithPhone) {
          throw new Error(
            "This phone number is already in use by another user"
          );
        }
      }

      // Generate temporary password for new users
      const generateTempPassword = () => {
        const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
        let password = "";
        for (let i = 0; i < 8; i++) {
          password += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return password;
      };

      const tempPassword = generateTempPassword();

      // Check if user already exists
      let user = await UserRepository.getUserByEmail(email);
      let isNewUser = false;

      // If user doesn't exist, create a new one
      if (!user) {
        isNewUser = true;
        const userData = {
          name,
          email,
          mobile_no: phoneNumber,
          status: "Active",
          role: [4], // Default jury role
          tempPassword: tempPassword, // Store temporary password
          mustChangePassword: true, // Flag to force password change on first login
        };
        user = await UserRepository.createUser(userData);
      } else if (
        user.mobile_no &&
        phoneNumber &&
        user.mobile_no !== phoneNumber
      ) {
        // if user already exists and we try to change his phone number
        throw new Error("already exists with a different phone number");
      }

      // Check if jury member already exists for this program
      const existingJury = await JuryRepository.findByUserAndProgram(
        user._id,
        programId
      );
      if (existingJury) {
        throw new JuryAlreadyExistsError();
      }

      // Generate invitation token
      const invitationToken = crypto.randomBytes(32).toString("hex");

      // Create jury member
      const juryMemberData = {
        userId: user._id,
        programId,
        roles: validRoles,
        areaOfExpertise,
        companyName,
        phoneNumber,
        invitationToken,
        invitationSent: true,
        invitationSentAt: new Date(),
        isNewUser, // Track if this is a new user
        tempPassword: isNewUser ? tempPassword : null, // Only store temp password for new users
      };

      const juryMember = await JuryRepository.create(juryMemberData);

      // Send invitation email with login credentials if new user
      await this.sendInvitationEmail(
        juryMember,
        user,
        isNewUser ? tempPassword : null,
        language
      );

      logger.info(`Jury member added successfully: ${juryMember._id}`);
      return juryMember;
    } catch (error) {
      logger.error("Error adding jury member:", error);
      if (error instanceof JuryAlreadyExistsError) {
        throw error;
      }
      if (error.message.includes("numéro de téléphone")) {
        throw error;
      }
      throw new JuryCreationFailedError();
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

      const juryMembers = await JuryRepository.findByProgramId(programId);
      const stats = await JuryRepository.getJuryStats(programId);

      return {
        juryMembers,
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
      if (updateData.roles) {
        // Validate roles
        const validRoles = updateData.roles.filter((role) =>
          Object.values(JuryRoles).includes(role)
        );
        if (validRoles.length > 0) {
          juryUpdateData.roles = validRoles;
        }
      }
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
   * @param {String} password - The new password (optional)
   * @returns {Promise<Object>} The updated jury member
   */
  async acceptInvitation(token, password = null) {
    try {
      if (!token) {
        throw new Error("Invitation token is required");
      }

      const juryMember = await JuryRepository.findByInvitationToken(token);
      if (!juryMember) {
        throw new JuryInvitationNotFoundError();
      }

      if (juryMember.invitationAccepted) {
        throw new JuryInvitationAlreadyAcceptedError();
      }

      // If this is a new user with a temporary password, update the user account
      if (juryMember.isNewUser && password) {
        const userUpdateData = {
          password: password, // This should be hashed in real implementation
          mustChangePassword: false,
          isValided: true,
          alreadyLogin: false,
        };

        await UserRepository.updateUser(
          juryMember.userId._id || juryMember.userId,
          userUpdateData
        );
      }

      const updatedJury = await JuryRepository.acceptInvitation(juryMember._id);

      logger.info(`Jury invitation accepted: ${juryMember._id}`);

      // Return a clean response object
      const response = {
        juryId: updatedJury._id,
        user: {
          id: updatedJury.userId._id,
          name: updatedJury.userId.name,
          email: updatedJury.userId.email,
          status: updatedJury.userId.status,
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
        areaOfExpertise: updatedJury.areaOfExpertise,
        companyName: updatedJury.companyName,
        phoneNumber: updatedJury.phoneNumber,
        isActive: updatedJury.isActive,
        invitationAccepted: updatedJury.invitationAccepted,
        invitationAcceptedAt: updatedJury.invitationAcceptedAt,
        loginInfo: juryMember.isNewUser
          ? {
              email: updatedJury.userId.email,
              requiresPasswordChange: false,
            }
          : null,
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
   * @param {Object} juryMember - The jury member
   * @param {Object} user - The user
   * @param {String} tempPassword - The temporary password
   * @param {String} language - The language code
   * @returns {Promise<void>}
   */
  async sendInvitationEmail(juryMember, user, tempPassword, language = "fr") {
    try {
      const program = juryMember.programId;
      const invitationLink = `${process.env.FRONTEND_URL}/jury/invitation/${juryMember.invitationToken}`;

      // Determine primary role for display
      const roles = juryMember.roles || [];
      let displayRole = "Evaluateur";
      if (roles.includes(JuryRoles.PRESIDENT)) {
        displayRole = "President";
      } else if (roles.includes(JuryRoles.RAPPORTEUR)) {
        displayRole = "Rapporteur";
      }

      // Build role description
      const roleDescriptions = [];
      if (roles.includes(JuryRoles.PRESIDENT))
        roleDescriptions.push("Président");
      if (roles.includes(JuryRoles.RAPPORTEUR))
        roleDescriptions.push("Rapporteur");
      if (roles.includes(JuryRoles.EVALUATEUR))
        roleDescriptions.push("Evaluateur");

      const fullRoleDescription = roleDescriptions.join(" et ");

      // Pass data directly, not nested in a 'data' object
      const emailData = {
        to: user.email,
        subject: `Invitation au Jury - ${program.name || "Programme"}`,
        template: "jury-invitation",
        userName: user.name,
        programName: program.name || "Programme",
        role: displayRole,
        fullRoleDescription,
        invitationLink,
        companyName: juryMember.companyName || "",
        areaOfExpertise: juryMember.areaOfExpertise || "",
        tempPassword,
        language,
      };

      await EmailService.sendEmail(emailData);

      logger.info(`Invitation email sent to: ${user.email}`);
    } catch (error) {
      logger.error("Error sending invitation email:", error);
      throw error;
    }
  }

  /**
   * Resend invitation to jury member
   * @param {String} juryId - The jury ID
   * @param {String} language - The language code
   * @returns {Promise<Object>} The updated jury member
   */
  async resendInvitation(juryId, language = "fr") {
    try {
      if (!juryId) {
        throw new Error("Jury ID is required");
      }

      const juryMember = await JuryRepository.findById(juryId);
      if (!juryMember) {
        throw new JuryNotFoundError();
      }

      if (juryMember.invitationAccepted) {
        throw new JuryInvitationAlreadyAcceptedError();
      }

      // Generate new invitation token
      const invitationToken = crypto.randomBytes(32).toString("hex");

      const updatedJury = await JuryRepository.update(juryId, {
        invitationToken,
        invitationSentAt: new Date(),
      });

      // Send invitation email
      await this.sendInvitationEmail(
        updatedJury,
        updatedJury.userId,
        null,
        language
      );

      logger.info(`Invitation resent to jury member: ${juryId}`);
      return updatedJury;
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

      // Check if jury access should still be valid based on program dates
      const isAccessValid = await this.isJuryAccessValid(programId);

      if (!isAccessValid) {
        logger.warn(
          `Jury access not valid for program ${programId} based on dates`
        );
        // Optionally, you could automatically deactivate jury members here
        // await this.deactivateJuryForProgram(programId);
        return [];
      }

      const activeMembers = await JuryRepository.getActiveJuryMembers(
        programId
      );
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

      // Check if jury access should still be valid based on program dates
      const isAccessValid = await this.isJuryAccessValid(programId);

      if (!isAccessValid) {
        logger.warn(
          `Jury access not valid for program ${programId} based on dates`
        );
        return [];
      }

      const juryMembers = await JuryRepository.getJuryMembersByRole(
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

      const result = await JuryRepository.deactivateByProgram(programId);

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

      const juryMember = await JuryRepository.findByInvitationToken(token);
      if (!juryMember) {
        throw new JuryInvitationNotFoundError();
      }

      if (juryMember.invitationAccepted) {
        throw new JuryInvitationAlreadyAcceptedError();
      }

      // Return safe invitation details
      return {
        userName: juryMember.userId.name,
        userEmail: juryMember.userId.email,
        programName: juryMember.programId.name,
        roles: juryMember.roles,
        companyName: juryMember.companyName,
        areaOfExpertise: juryMember.areaOfExpertise,
        invitationSentAt: juryMember.invitationSentAt,
        isNewUser: juryMember.isNewUser,
        requiresPasswordSetup: juryMember.isNewUser && juryMember.tempPassword,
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
