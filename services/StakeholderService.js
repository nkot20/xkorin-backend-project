const {
  StakeholderRoles,
  StakeholderSubRoles,
} = require("../models/Prog_Int_Actors");
const { StakeholderUtils } = require("../utils/stakeholderRoles");
const stakeholderRepository = require("../repositories/StakeholderRepository");
const UserRepository = require("../repositories/UserRepository");
const userOrganizationRepository = require("../repositories/UserOrganizationRepository");
const UserOrganisation = require("../models/UserOrganisation");
const Program = require("../models/Program");
const KeycloakService = require("./keycloakService");
const EmailService = require("./emailService");
const crypto = require("crypto");
const bcrypt = require("bcrypt");
const Roles = require("../config/role");
const { UserType } = require("../utils/enum");
const logger = require("../logger");

/**
 * Service for comprehensive stakeholder management
 * Handles business logic for stakeholder operations
 */
class StakeholderService {
  /**
   * Add a new stakeholder to a program with complete workflow
   * @param {Object} stakeholderData - Stakeholder information
   * @param {string} currentUserId - ID of the user creating the stakeholder
   * @returns {Promise<Object>} Created stakeholder with full details
   */
  async addStakeholder(stakeholderData, currentUserId) {
    let kcUser = null;
    let adminAccessToken = null;
    let newUser = null;
    let userOrganisation = null;
    let stakeholder = null;

    try {
      const {
        name,
        email,
        phone,
        role,
        subRole,
        organizationId,
        programId,
        notes = "",
        areaOfExpertise = "",
        expirationDate,
        language = "fr",
        customPermissions = {},
      } = stakeholderData;

      // Validate required fields
      if (!name || !email || !role || !organizationId || !programId) {
        throw new Error(
          "Required fields missing: name, email, role, organizationId, and programId are required"
        );
      }

      // Validation de la combinaison rôle/sous-rôle
      if (!this.isValidRoleCombination(role, subRole)) {
        throw new Error(`Invalid sub-role '${subRole}' for role '${role}'`);
      }

      // Vérifier que le programme existe
      await this.validateProgram(programId);

      // Check if phone number is already in use by another user
      if (phone) {
        const existingUserWithPhone = await UserRepository.findByPhoneNumber(
          phone
        );
        if (existingUserWithPhone) {
          throw new Error("Phone number already in use by another user");
        }
      }

      const tempPassword = this.generateTempPassword();
      let user = await UserRepository.getUserByEmail(email);
      let isNewUser = false;

      // Step 1: Handle User creation/retrieval
      if (!user) {
        isNewUser = true;

        // 1.1: Try to create user in Keycloak (optional for stakeholders)
        let keycloakCreationSkipped = false;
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
            try {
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
            } catch (createError) {
              logger.warn(
                `Failed to create user in Keycloak: ${email}`,
                createError.message
              );
              // Skip Keycloak creation and continue without it
              keycloakCreationSkipped = true;
              logger.info(
                `Continuing stakeholder creation without Keycloak user for: ${email}`
              );
            }
          }
        } catch (keycloakError) {
          logger.warn(
            "Keycloak operation failed, continuing without Keycloak:",
            {
              email,
              error: keycloakError.message,
            }
          );
          keycloakCreationSkipped = true;
          logger.info(
            `Continuing stakeholder creation without Keycloak for: ${email}`
          );
        }

        // 1.2: Create user in MongoDB
        const userData = {
          name,
          email: email.toLowerCase(),
          mobile_no: phone,
          keycloakId: kcUser ? kcUser.id : null, // Set to null if Keycloak creation was skipped
          status: "Active",
          role: [Roles.STAKEHOLDER],
          type: UserType.STAKEHOLDER, // Required field for User model
          isValided: false, // Not validated until they accept invitation
          alreadyLogin: false,
        };
        newUser = await UserRepository.createUser(userData);
        user = newUser;

        // 1.3: Assign stakeholder role in Keycloak (if user was created)
        if (kcUser && !keycloakCreationSkipped) {
          try {
            await KeycloakService.assignRolesToUser(
              kcUser.id,
              ["stakeholder"],
              adminAccessToken
            );
            logger.info(`Stakeholder role assigned in Keycloak for: ${email}`);
          } catch (roleError) {
            logger.warn(
              `Unable to assign stakeholder role in Keycloak for ${email}:`,
              roleError.message
            );
          }
        } else {
          logger.info(
            `Skipping Keycloak role assignment for: ${email} (Keycloak creation was skipped)`
          );
        }

        logger.info(`New user created for stakeholder: ${user._id}`);
      } else {
        // Check if user already exists with different phone number
        if (user.mobile_no && phone && user.mobile_no !== phone) {
          throw new Error("User already exists with different phone number");
        }

        // Update mobile_no if it wasn't set before
        if (!user.mobile_no && phone) {
          await UserRepository.updateUser(user._id, { mobile_no: phone });
          user.mobile_no = phone;
        }
      }

      // Step 2: Handle UserOrganisation creation/retrieval
      userOrganisation =
        await userOrganizationRepository.findByUserAndOrganization(
          user._id,
          organizationId
        );

      if (!userOrganisation) {
        const userOrgData = {
          user_id: user._id,
          organisation_id: organizationId,
          function: areaOfExpertise || "",
          role: role,
          status: "active",
        };
        userOrganisation = await userOrganizationRepository.create(userOrgData);
        logger.info(`New user organization created: ${userOrganisation._id}`);
      }

      // Step 3: Check for duplicate stakeholder
      await this.checkDuplicateStakeholder(
        userOrganisation._id,
        programId,
        role,
        subRole
      );

      // Step 4: Calculate dates
      const activationDate = new Date();
      let finalExpirationDate;

      if (expirationDate) {
        const providedExpiration = new Date(expirationDate);
        if (providedExpiration <= activationDate) {
          logger.warn(
            `Provided expiration date ${expirationDate} is in the past. Using calculated date instead.`
          );
          finalExpirationDate = this.calculateDefaultExpirationDate();
        } else {
          finalExpirationDate = providedExpiration;
        }
      } else {
        finalExpirationDate = this.calculateDefaultExpirationDate();
      }

      // Step 5: Calculate permissions
      const defaultPermissions = StakeholderUtils.getPermissions(role, subRole);
      const finalPermissions = { ...defaultPermissions, ...customPermissions };

      // Step 6: Create stakeholder
      const stakeholderPayload = {
        role,
        subRole,
        UserOrganisationId: userOrganisation._id,
        ProgramId: programId,
        notes,
        areaOfExpertise,
        expirationDate: finalExpirationDate,
        activationDate: activationDate,
        customPermissions: new Map(Object.entries(finalPermissions)),
        status: "invited",
        invitedAt: new Date(),
        invitationToken: crypto.randomBytes(32).toString("hex"),
      };

      stakeholder = await stakeholderRepository.create(stakeholderPayload);
      logger.info(`Stakeholder created: ${stakeholder._id}`);

      // Step 7: Send invitation email
      logger.info(
        `Sending invitation email to ${
          user.email
        }: isNewUser=${isNewUser}, tempPassword=${
          isNewUser ? tempPassword : null
        }`
      );

      await this.sendInvitationEmail({
        stakeholder,
        userOrganisation,
        user,
        isNewUser,
        tempPassword: isNewUser ? tempPassword : null,
        language,
      });

      return {
        stakeholder,
        userOrganisation,
        user,
        isNewUser,
        message: "Stakeholder added successfully and invitation sent",
      };
    } catch (error) {
      logger.error("Error adding stakeholder:", error);

      // Handle error by cleaning up partial data
      await this.handleStakeholderCreationError(error, {
        kcUser,
        adminAccessToken,
        newUser,
        userOrganisation,
        stakeholder,
        email: stakeholderData.email,
      });

      throw error;
    }
  }

  /**
   * Update stakeholder role and sub-role
   * @param {string} stakeholderId - Stakeholder ID
   * @param {string} newRole - New main role
   * @param {string} newSubRole - New sub-role
   * @param {Object} additionalData - Additional data to update
   * @returns {Promise<Object>} Updated stakeholder
   */
  async updateStakeholderRole(
    stakeholderId,
    newRole,
    newSubRole,
    additionalData = {}
  ) {
    try {
      const stakeholder = await stakeholderRepository.findById(stakeholderId);
      if (!stakeholder) {
        throw new Error("Stakeholder not found");
      }

      // Si les rôles sont fournis, les valider
      const roleToUpdate = newRole || stakeholder.role;
      const subRoleToUpdate = newSubRole || stakeholder.subRole;

      // Validation de la nouvelle combinaison
      if (newRole || newSubRole) {
        if (!this.isValidRoleCombination(roleToUpdate, subRoleToUpdate)) {
          throw new Error(
            `Invalid sub-role '${subRoleToUpdate}' for role '${roleToUpdate}'`
          );
        }

        // Vérifier les doublons si le rôle change
        if (
          stakeholder.role !== roleToUpdate ||
          stakeholder.subRole !== subRoleToUpdate
        ) {
          await this.checkDuplicateStakeholder(
            stakeholder.UserOrganisationId,
            stakeholder.ProgramId,
            roleToUpdate,
            subRoleToUpdate,
            stakeholderId // Exclude current stakeholder from duplicate check
          );
        }
      }

      // Préparer les données de mise à jour
      const updateData = { ...additionalData };

      // Mise à jour des rôles et permissions si nécessaire
      if (newRole || newSubRole) {
        const newPermissions = StakeholderUtils.getPermissions(
          roleToUpdate,
          subRoleToUpdate
        );

        updateData.role = roleToUpdate;
        updateData.subRole = subRoleToUpdate;
        updateData.customPermissions = new Map(Object.entries(newPermissions));
      }

      const updatedStakeholder = await stakeholderRepository.findByIdAndUpdate(
        stakeholderId,
        updateData
      );

      logger.info(`Stakeholder role updated: ${stakeholderId}`);

      return await this.getStakeholderById(updatedStakeholder._id);
    } catch (error) {
      logger.error(`Error updating stakeholder role: ${error.message}`);
      throw error;
    }
  }

  /**
   * Invite a stakeholder
   * @param {string} stakeholderId - Stakeholder ID
   * @returns {Promise<Object>} Updated stakeholder with invitation details
   */
  async inviteStakeholder(stakeholderId) {
    try {
      const stakeholder = await stakeholderRepository.findById(stakeholderId);
      if (!stakeholder) {
        throw new Error("Stakeholder not found");
      }

      const updateData = {
        status: "invited",
      };

      // Token will be auto-generated in pre-save middleware
      const updatedStakeholder = await stakeholderRepository.findByIdAndUpdate(
        stakeholderId,
        updateData
      );

      logger.info(`Stakeholder invited: ${stakeholderId}`);

      return await this.getStakeholderById(updatedStakeholder._id);
    } catch (error) {
      logger.error(`Error inviting stakeholder: ${error.message}`);
      throw error;
    }
  }

  /**
   * Accept stakeholder invitation
   * @param {string} invitationToken - Invitation token
   * @returns {Promise<Object>} Activated stakeholder
   */
  async acceptInvitation(invitationToken) {
    try {
      const stakeholder = await stakeholderRepository.findByInvitationToken(
        invitationToken
      );
      if (!stakeholder) {
        throw new Error("Invalid invitation token");
      }

      if (stakeholder.status !== "invited") {
        throw new Error("Invitation is not in invited status");
      }

      const updateData = {
        status: "active",
        acceptedAt: new Date(),
        isActive: true,
      };

      const updatedStakeholder = await stakeholderRepository.findByIdAndUpdate(
        stakeholder._id,
        updateData
      );

      logger.info(`Stakeholder invitation accepted: ${stakeholder._id}`);

      return await this.getStakeholderById(updatedStakeholder._id);
    } catch (error) {
      logger.error(`Error accepting invitation: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get stakeholder by ID with populated data
   * @param {string} stakeholderId - Stakeholder ID
   * @returns {Promise<Object>} Stakeholder with populated data
   */
  async getStakeholderById(stakeholderId) {
    try {
      const stakeholder = await stakeholderRepository.findById(stakeholderId, {
        populate: ["UserOrganisationId", "ProgramId"],
      });

      if (!stakeholder) {
        throw new Error("Stakeholder not found");
      }

      return stakeholder;
    } catch (error) {
      logger.error(`Error getting stakeholder: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get all stakeholders for a program
   * @param {string} programId - Program ID
   * @param {Object} filters - Additional filters
   * @returns {Promise<Array>} List of stakeholders
   */
  async getStakeholdersByProgram(programId, filters = {}) {
    try {
      const stakeholders = await stakeholderRepository.findByProgram(
        programId,
        filters
      );
      return stakeholders;
    } catch (error) {
      logger.error(`Error getting stakeholders by program: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get stakeholders by role and sub-role
   * @param {string} programId - Program ID
   * @param {string} role - Main role
   * @param {string} subRole - Sub-role (optional)
   * @returns {Promise<Array>} Filtered stakeholders
   */
  async getStakeholdersByRole(programId, role, subRole = null) {
    try {
      return await stakeholderRepository.findByRole(programId, role, subRole);
    } catch (error) {
      logger.error(`Error getting stakeholders by role: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get stakeholders with specific permission
   * @param {string} programId - Program ID
   * @param {string} permission - Permission to check
   * @returns {Promise<Array>} Stakeholders with the permission
   */
  async getStakeholdersWithPermission(programId, permission) {
    try {
      return await stakeholderRepository.findWithPermission(
        programId,
        permission
      );
    } catch (error) {
      logger.error(
        `Error getting stakeholders with permission: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Remove stakeholder from program with cascade deletion
   * @param {string} stakeholderId - Stakeholder ID
   * @param {boolean} cascadeDelete - Whether to delete associated User and UserOrganisation (default: false)
   * @returns {Promise<boolean>} Success status
   */
  async removeStakeholder(stakeholderId, cascadeDelete = false) {
    try {
      // First, get the stakeholder with populated data
      const stakeholder = await stakeholderRepository.findById(stakeholderId, {
        populate: ["UserOrganisationId"],
      });

      if (!stakeholder) {
        throw new Error("Stakeholder not found");
      }

      // Delete the stakeholder entry
      await stakeholderRepository.findByIdAndDelete(stakeholderId);
      logger.info(`Stakeholder removed: ${stakeholderId}`);

      // If cascade delete is enabled, clean up associated data
      if (cascadeDelete && stakeholder.UserOrganisationId) {
        await this.cleanupAssociatedData(stakeholder.UserOrganisationId);
      }

      return true;
    } catch (error) {
      logger.error(`Error removing stakeholder: ${error.message}`);
      throw error;
    }
  }

  /**
   * Clean up associated User and UserOrganisation data
   * @param {string} userOrganisationId - UserOrganisation ID to clean up
   * @private
   */
  async cleanupAssociatedData(userOrganisationId) {
    try {
      const UserOrganisation = require("../models/UserOrganisation");
      const UserRepository = require("../repositories/UserRepository");

      // Get the UserOrganisation with populated user data
      const userOrg = await UserOrganisation.findById(
        userOrganisationId
      ).populate("user_id");

      if (!userOrg) {
        logger.warn(`UserOrganisation not found: ${userOrganisationId}`);
        return;
      }

      // Check if this UserOrganisation is referenced by other stakeholders
      const otherStakeholders =
        await stakeholderRepository.findByUserOrganisation(userOrganisationId);

      if (otherStakeholders.length > 0) {
        logger.info(
          `UserOrganisation ${userOrganisationId} is still referenced by ${otherStakeholders.length} other stakeholders. Skipping deletion.`
        );
        return;
      }

      // Delete the UserOrganisation entry
      await UserOrganisation.findByIdAndDelete(userOrganisationId);
      logger.info(`UserOrganisation deleted: ${userOrganisationId}`);

      // Check if the user is referenced by other UserOrganisations
      if (userOrg.user_id) {
        const otherUserOrgs = await UserOrganisation.find({
          user_id: userOrg.user_id._id,
        });

        if (otherUserOrgs.length > 0) {
          logger.info(
            `User ${userOrg.user_id._id} is still referenced by ${otherUserOrgs.length} other UserOrganisations. Skipping user deletion.`
          );
          return;
        }

        // Delete the User entry
        await UserRepository.deleteUser(userOrg.user_id._id);
        logger.info(`User deleted: ${userOrg.user_id._id}`);

        // Also clean up from Keycloak if keycloakId exists
        if (userOrg.user_id.keycloakId) {
          try {
            const KeycloakService = require("./keycloakService");
            const adminAccessToken =
              await KeycloakService.getAdminAccessToken();
            await KeycloakService.deleteUserFromKeycloak(
              userOrg.user_id.keycloakId,
              adminAccessToken
            );
            logger.info(
              `User deleted from Keycloak: ${userOrg.user_id.keycloakId}`
            );
          } catch (kcError) {
            logger.warn(
              `Could not delete user from Keycloak: ${kcError.message}`
            );
          }
        }
      }
    } catch (error) {
      logger.error(`Error during cleanup of associated data: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get available sub-roles for a main role
   * @param {string} mainRole - Main role
   * @returns {Object} Available sub-roles
   */
  getAvailableSubRoles(mainRole) {
    return StakeholderUtils.getSubRoles(mainRole);
  }

  /**
   * Get all available main roles
   * @returns {Array} List of main roles
   */
  getAllRoles() {
    return StakeholderUtils.getAllRoles();
  }

  /**
   * Check if a role combination is valid
   * @param {string} mainRole - Main role
   * @param {string} subRole - Sub-role
   * @returns {boolean} Validity status
   */
  isValidRoleCombination(mainRole, subRole) {
    return StakeholderUtils.isValidRoleCombination(mainRole, subRole);
  }

  /**
   * Get stakeholder statistics for a program
   * @param {string} programId - Program ID
   * @returns {Promise<Object>} Statistics
   */
  async getStakeholderStats(programId) {
    try {
      return await stakeholderRepository.getStatsByProgram(programId);
    } catch (error) {
      logger.error(`Error getting stakeholder stats: ${error.message}`);
      throw error;
    }
  }

  // Private helper methods

  /**
   * Validate that user organisation exists
   * @private
   */
  async validateUserOrganisation(userOrganisationId) {
    const userOrg = await UserOrganisation.findById(userOrganisationId);
    if (!userOrg) {
      throw new Error("User organisation not found");
    }
    return userOrg;
  }

  /**
   * Validate that program exists
   * @private
   */
  async validateProgram(programId) {
    const program = await Program.findById(programId);
    if (!program) {
      throw new Error("Program not found");
    }
    return program;
  }

  /**
   * Check for duplicate stakeholder
   * @private
   */
  async checkDuplicateStakeholder(
    userOrganisationId,
    programId,
    role,
    subRole,
    excludeId = null
  ) {
    const hasDuplicate = await stakeholderRepository.checkDuplicate(
      userOrganisationId,
      programId,
      role,
      subRole,
      excludeId
    );

    if (hasDuplicate) {
      const displayName = StakeholderUtils.getDisplayName(role, subRole);
      throw new Error(
        `User already has the role '${displayName}' in this program`
      );
    }
  }

  /**
   * Generate temporary password for new users
   * @returns {string} Temporary password
   * @private
   */
  generateTempPassword() {
    return crypto.randomBytes(8).toString("hex");
  }

  /**
   * Calculate default expiration date (1 year from now)
   * @returns {Date} Expiration date
   * @private
   */
  calculateDefaultExpirationDate() {
    const expirationDate = new Date();
    expirationDate.setFullYear(expirationDate.getFullYear() + 1);
    return expirationDate;
  }

  /**
   * Send invitation email to stakeholder
   * @param {Object} data - Email data
   * @private
   */
  async sendInvitationEmail(data) {
    try {
      const {
        stakeholder,
        userOrganisation,
        user,
        isNewUser,
        tempPassword,
        language = "fr",
      } = data;

      // Get program details
      const program = await Program.findById(stakeholder.ProgramId);
      if (!program) {
        throw new Error("Program not found for email");
      }

      const emailData = {
        to: user.email,
        subject:
          language === "fr"
            ? `Invitation au programme: ${program.name}`
            : `Program Invitation: ${program.name}`,
        template: "stakeholder-invitation",
        data: {
          userName: user.name,
          programName: program.name,
          role: stakeholder.role,
          subRole: stakeholder.subRole,
          organizationName:
            userOrganisation.organisation_name || "Organization",
          invitationToken: stakeholder.invitationToken,
          isNewUser,
          tempPassword,
          loginUrl: process.env.FRONTEND_URL || "https://app.xkorin.com",
          acceptInvitationUrl: `${
            process.env.FRONTEND_URL || "https://app.xkorin.com"
          }/accept-stakeholder-invitation?token=${stakeholder.invitationToken}`,
          language,
        },
      };

      // Skip email in development if SMTP is not configured properly
      if (
        process.env.NODE_ENV === "development" &&
        (!process.env.MAIL_HOST || !process.env.MAIL_PASSWORD)
      ) {
        logger.warn(`Email sending skipped in development for: ${user.email}`);
        logger.info(
          `Invitation details: Token=${
            stakeholder.invitationToken
          }, TempPassword=${tempPassword || "N/A"}`
        );
      } else {
        await EmailService.sendEmail(emailData);
        logger.info(`Invitation email sent to stakeholder: ${user.email}`);
      }
    } catch (error) {
      logger.error("Error sending stakeholder invitation email:", error);
      // Don't throw error to avoid breaking the main flow
      logger.info(
        `Invitation details for manual sending: Email=${
          data.user?.email || "unknown"
        }, Token=${
          data.stakeholder?.invitationToken || "unknown"
        }, TempPassword=${data.tempPassword || "N/A"}`
      );
    }
  }

  /**
   * Handle stakeholder creation error and cleanup
   * @param {Error} error - Original error
   * @param {Object} data - Data for cleanup
   * @private
   */
  async handleStakeholderCreationError(error, data) {
    const {
      kcUser,
      adminAccessToken,
      newUser,
      userOrganisation,
      stakeholder,
      email,
    } = data;

    try {
      // If stakeholder was created, remove it
      if (stakeholder) {
        await stakeholderRepository.findByIdAndDelete(stakeholder._id);
        logger.info(`Cleaned up stakeholder: ${stakeholder._id}`);
      }

      // If userOrganisation was created, we might want to keep it as it could be useful
      // Only remove if it was created just for this stakeholder and has no other associations

      // If new user was created in MongoDB, remove it
      if (newUser) {
        await UserRepository.deleteUser(newUser._id);
        logger.info(`Cleaned up user from MongoDB: ${newUser._id}`);
      }

      // If user was created in Keycloak, remove it
      if (kcUser && adminAccessToken && newUser) {
        try {
          await KeycloakService.deleteUserFromKeycloak(
            kcUser.id,
            adminAccessToken
          );
          logger.info(`Cleaned up user from Keycloak: ${email}`);
        } catch (kcError) {
          logger.warn(
            `Could not clean up Keycloak user ${email}:`,
            kcError.message
          );
        }
      }
    } catch (cleanupError) {
      logger.error("Error during stakeholder creation cleanup:", cleanupError);
    }
  }
}

module.exports = new StakeholderService();
