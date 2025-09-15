const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const UserCompanyNotFoundError = require("../exceptions/UserCompanyNotFoundError");
const UserNotFoundError = require("../exceptions/UserNotFoundError");
const logger = require("../logger");
const CompanyRepository = require("../repositories/CompanyRepository");
const UsagerCompanyRepository = require("../repositories/UsagerCompanyRepository");
const userCompanyRepository = require("../repositories/UsagerCompanyRepository");
const UsagerRepository = require("../repositories/UsagerRepository");
const UserRepository = require("../repositories/UserRepository");
const userService = require("../services/UserService");
const Company = require("../models/Company");
const UserOrganisation = require("../models/UserOrganisation");
const Institution = require("../models/Institution");
const Organization = require("../models/Organization");
class UserController {
  async updateUser(req, res, next) {
    const { keycloakId } = req.params;
    let updates = { ...req.body }; // Fields to update

    try {
      // Handle avatar upload if present
      if (req.file) {
        const avatarPath = `/uploads/${req.file.filename}`;
        updates.avatar = avatarPath;
      }

      const updatedUser = await userService.updateUser(keycloakId, updates);

      // Respond with the updated user
      res.status(200).json({
        message: "User successfully updated.",
        user: updatedUser,
      });
    } catch (error) {
      logger.error("Error updating user:", error, { timestamp: new Date() });
      next(new GeneralInternalServerError());
    }
  }

  /**
   * Update user profile by MongoDB ID (optimized for avatar updates)
   */
  async updateUserProfile(req, res, next) {
    const { userId } = req.params;
    let updates = { ...req.body }; // Fields to update

    try {
      // Handle avatar upload if present
      if (req.file) {
        const avatarPath = `/uploads/${req.file.filename}`;
        updates.avatar = avatarPath;
      }

      const updatedUser = await userService.updateUserById(userId, updates);

      // Respond with the updated user
      res.status(200).json({
        message: "User profile successfully updated.",
        user: updatedUser,
      });
    } catch (error) {
      logger.error("Error updating user profile:", error, {
        timestamp: new Date(),
      });
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message: error.message || "Error updating user profile.",
        });
      }
    }
  }

  async getUserWithCompany(req, res, next) {
    try {
      const { userId } = req.params;

      // Retrieve user by ID
      const user = await UserRepository.getUserById(userId);

      if (!user) {
        throw new UserNotFoundError();
      }

      // Retrieve user-organization relationship via UserOrganisation

      const userOrganisation = await UserOrganisation.findOne({
        user_id: userId,
      }).populate("organisation_id");

      if (!userOrganisation) {
        return res.status(404).json({
          message: "User not associated with an organization.",
        });
      }

      let organizationData = null;

      // Depending on the user type, retrieve specific data
      if (user.type === "company") {
        // For companies, use the Company model (which inherits from Organization)

        organizationData = await Company.findById(
          userOrganisation.organisation_id
        );
      } else if (user.type === "institution") {
        // For institutions, use the Institution model (which inherits from Organization)

        organizationData = await Institution.findById(
          userOrganisation.organisation_id
        );
      } else {
        // If the type is not recognized, use the base Organization

        organizationData = await Organization.findById(
          userOrganisation.organisation_id
        );
      }

      if (!organizationData) {
        return res.status(404).json({
          message: "Organization information not found.",
        });
      }

      // Create combined data for compatibility with eligibility validation
      const combinedUserData = {
        ...user.toObject(),
        // Add organization information
        organization: organizationData.toObject(),
        // Add user-organization relationship information
        userOrganisation: {
          function: userOrganisation.function,
          role: userOrganisation.role,
          status: userOrganisation.status,
        },
      };

      // Function to remove sensitive fields
      const removeSensitiveFields = (userObj) => {
        const cleanedUser = { ...userObj };
        delete cleanedUser.password;
        delete cleanedUser.salt;
        delete cleanedUser.resetToken;
        delete cleanedUser.resetTokenExpiration;
        delete cleanedUser.validationToken;
        delete cleanedUser.validationExpirationToken;
        delete cleanedUser.resetPasswordToken;
        delete cleanedUser.resetPasswordExpires;
        return cleanedUser;
      };

      // Clean user data
      const cleanedUser = removeSensitiveFields(user.toObject());

      // Remove sensitive fields from combined data
      const cleanedCombinedUserData = removeSensitiveFields(combinedUserData);

      // Retourner les informations combinées avec les formats séparés et combinés
      return res.status(200).json({
        user: cleanedUser,
        organization: organizationData,
        userOrganisation,
        // Add combined data for compatibility with eligibility validation
        combinedUserData: cleanedCombinedUserData,
      });
    } catch (error) {
      logger.error("Error with getUserWithCompany:", error);
      next(new GeneralInternalServerError());
    }
  }

  async updateUserAndUsager(req, res, next) {
    try {
      const { userId } = req.params;
      let updates = { ...req.body };

      // Handle avatar upload if present
      if (req.file) {
        const avatarPath = `/uploads/${req.file.filename}`;
        updates.avatar = avatarPath;
      }

      const user = await UserRepository.getUserById(userId);
      if (!user || !user.keycloakId) {
        return res.status(404).json({
          message: "User or Keycloak ID not found",
        });
      }

      const keycloakId = user.keycloakId;
      const result = await userService.updateUserAndUsager(
        keycloakId,
        updates,
        userId
      );

      return res.status(200).json({
        message: "User and Usager updated successfully",
        data: result,
      });
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res
          .status(500)
          .json({ message: error.message || "Error during update user." });
      }
    }
  }

  async updateUserAndCompany(req, res, next) {
    try {
      const { userId } = req.params;
      let updates = { ...req.body };

      // Handle avatar upload if present
      if (req.file) {
        const avatarPath = `/uploads/${req.file.filename}`;
        updates.avatar = avatarPath;
      }

      // Retrieve user
      const user = await UserRepository.getUserById(userId);
      if (!user) {
        return res.status(404).json({
          message: "User not found.",
        });
      }

      // Verify that the user is of type company
      if (user.type !== "company") {
        return res.status(400).json({
          message: "This route is only for users of type company.",
        });
      }

      // Retrieve user-organization relationship
      logger.info(`Search for UserOrganisation for userId: ${userId}`);
      let userOrganisation = await UserOrganisation.findOne({
        user_id: userId,
      });

      if (!userOrganisation) {
        logger.warn(`No UserOrganisation found for userId: ${userId}`);
        return res.status(404).json({
          message:
            "User-organization relationship not found. The user must first be associated with an organization.",
        });
      }

      logger.info(
        `UserOrganisation found: ${userOrganisation._id}, organisation_id: ${userOrganisation.organisation_id}`
      );

      // Separate update fields
      const userFields = [
        "email",
        "name",
        "status",
        "avatar",
        "isValided",
        "alreadyLogin",
        "mobile_no",
        "gender",
        "user_address",
      ];

      const companyFields = [
        "legalName",
        "commercialName",
        "acronym",
        "address",
        "phone",
        "websiteUrl",
        "logoUrl",
        "description",
        "registrationNumber",
        "taxId",
        "foundingDate",
        "sector",
        "industryCode",
        "numberOfEmployees",
        "annualRevenue",
        "currency",
        "capital",
        "stockTicker",
      ];

      const userOrganisationFields = ["function", "role"];

      const userUpdates = {};
      const companyUpdates = {};
      const userOrgUpdates = {};

      // Filtrer les mises à jour
      Object.keys(updates).forEach((key) => {
        if (userFields.includes(key)) {
          userUpdates[key] = updates[key];
        } else if (companyFields.includes(key)) {
          companyUpdates[key] = updates[key];
        } else if (userOrganisationFields.includes(key)) {
          userOrgUpdates[key] = updates[key];
        } else if (
          key === "role" &&
          Array.isArray(updates[key]) &&
          typeof updates[key][0] === "number"
        ) {
          // Special handling for user role (array of numbers)
          userUpdates[key] = updates[key];
        }
      });

      // Update user first (without Keycloak to avoid errors)
      if (Object.keys(userUpdates).length > 0) {
        try {
          logger.info(`Update user ${userId} with:`, userUpdates);

          // Use directly the User model instead of the repository
          const User = require("../models/User");
          const updatedUser = await User.findByIdAndUpdate(
            userId,
            userUpdates,
            { new: true, runValidators: true }
          );

          if (!updatedUser) {
            logger.error(`User ${userId} not found for update`);
            return res.status(404).json({
              message: "User not found.",
            });
          }

          logger.info(`User ${userId} updated successfully`);
        } catch (error) {
          logger.error("Error updating user:", error);
          return res.status(500).json({
            message: "Error updating user.",
          });
        }
      }

      // Update company if necessary
      if (Object.keys(companyUpdates).length > 0) {
        try {
          await Company.findByIdAndUpdate(
            userOrganisation.organisation_id,
            companyUpdates,
            { new: true }
          );
        } catch (error) {
          logger.error("Error updating company:", error);
          return res.status(500).json({
            message: "Error updating company.",
          });
        }
      }

      // Update user-organization relationship if necessary
      if (Object.keys(userOrgUpdates).length > 0) {
        try {
          await UserOrganisation.findByIdAndUpdate(
            userOrganisation._id,
            userOrgUpdates,
            { new: true }
          );
        } catch (error) {
          logger.error("Error updating user-organization relationship:", error);
          return res.status(500).json({
            message: "Error updating user-organization relationship.",
          });
        }
      }

      // Update Keycloak in background (without failing the request)
      if (userUpdates.email || userUpdates.name) {
        try {
          const keycloakService = require("../services/keycloakService");
          const adminAccessToken = await keycloakService.getAdminAccessToken();
          const dataKeycloak = {};
          if (userUpdates.email) dataKeycloak.email = userUpdates.email;
          if (userUpdates.name) dataKeycloak.firstName = userUpdates.name;

          await keycloakService.updateUserInKeycloak(
            user.keycloakId,
            dataKeycloak,
            adminAccessToken
          );
        } catch (keycloakError) {
          // Log l'erreur mais ne fait pas échouer la requête
          logger.warn(
            "Failed to update Keycloak (non blocking):",
            keycloakError.message
          );
        }
      }

      // Retrieve updated data
      const updatedUser = await UserRepository.getUserById(userId);
      const updatedCompany = await Company.findById(
        userOrganisation.organisation_id
      );
      const updatedUserOrg = await UserOrganisation.findById(
        userOrganisation._id
      );

      // Clean sensitive data
      const removeSensitiveFields = (userObj) => {
        const cleanedUser = { ...userObj };
        delete cleanedUser.password;
        delete cleanedUser.salt;
        delete cleanedUser.resetToken;
        delete cleanedUser.resetTokenExpiration;
        delete cleanedUser.validationToken;
        delete cleanedUser.validationExpirationToken;
        delete cleanedUser.resetPasswordToken;
        delete cleanedUser.resetPasswordExpires;
        return cleanedUser;
      };

      const cleanedUser = removeSensitiveFields(updatedUser.toObject());

      return res.status(200).json({
        message: "User and company updated successfully",
        data: {
          user: cleanedUser,
          company: updatedCompany,
          userOrganisation: updatedUserOrg,
        },
      });
    } catch (error) {
      logger.error("Error updating user/company:", error);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message: error.message || "Error updating user/company.",
        });
      }
    }
  }

  /**
   * Get institution profile for an employee
   */
  async getInstitutionProfile(req, res, next) {
    try {
      const { userId } = req.params;

      const result = await userService.getInstitutionProfile(userId);

      return res.status(200).json({
        message: "Institution profile retrieved successfully",
        data: result,
      });
    } catch (error) {
      logger.error("Error getting institution profile:", error);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message: error.message || "Error retrieving institution profile.",
        });
      }
    }
  }

  /**
   * Update institution profile (admin only) - supports both JSON and FormData with file uploads
   */
  async updateInstitutionProfile(req, res, next) {
    try {
      const { userId } = req.params;
      let updates = { ...req.body };

      // Handle file uploads if present
      if (req.files) {
        // Initialize customization object if not present
        if (!updates.customization) {
          updates.customization = {};
        }

        // Handle logo upload
        if (req.files.logo && req.files.logo[0]) {
          const logoPath = `/logos/${req.files.logo[0].filename}`;
          updates.customization.logo = logoPath;
        }

        // Handle signature upload
        if (req.files.signature && req.files.signature[0]) {
          const signaturePath = `/signatures/${req.files.signature[0].filename}`;
          updates.customization.signature = signaturePath;
        }
      }

      const result = await userService.updateInstitutionProfile(
        userId,
        updates
      );

      return res.status(200).json({
        message: "Institution profile updated successfully",
        data: result,
      });
    } catch (error) {
      logger.error("Error updating institution profile:", error);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message: error.message || "Error updating institution profile.",
        });
      }
    }
  }

  /**
   * Update employee profile (basic user info)
   */
  async updateEmployeeProfile(req, res, next) {
    try {
      const { userId } = req.params;
      let updates = { ...req.body };

      // Handle avatar upload if present
      if (req.file) {
        const avatarPath = `/uploads/${req.file.filename}`;
        updates.avatar = avatarPath;
      }

      const user = await UserRepository.getUserById(userId);
      if (!user || !user.keycloakId) {
        return res.status(404).json({
          message: "User or Keycloak ID not found.",
        });
      }

      const keycloakId = user.keycloakId;
      const result = await userService.updateEmployeeProfile(
        keycloakId,
        userId,
        updates
      );

      return res.status(200).json({
        message: "Employee profile updated successfully",
        data: result,
      });
    } catch (error) {
      logger.error("Error updating employee profile:", error);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message: error.message || "Error updating employee profile.",
        });
      }
    }
  }

  /**
   * Upload institution logo (admin only)
   */
  async uploadInstitutionLogo(req, res, next) {
    try {
      const { userId } = req.params;

      if (!req.file) {
        return res.status(400).json({
          message: "no file logo provided.",
        });
      }

      // Build relative path for logo
      const logoPath = `/logos/${req.file.filename}`;

      const result = await userService.updateInstitutionProfile(userId, {
        customization: {
          logo: logoPath,
        },
      });

      return res.status(200).json({
        message: "Institution logo uploaded successfully",
        data: {
          institution: result,
          logoPath: logoPath,
        },
      });
    } catch (error) {
      logger.error("Error uploading institution logo:", error);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message: error.message || "Error uploading institution logo.",
        });
      }
    }
  }

  /**
   * Remove institution logo (admin only)
   */
  async removeInstitutionLogo(req, res, next) {
    try {
      const { userId } = req.params;

      const result = await userService.updateInstitutionProfile(userId, {
        logoAction: "remove",
      });

      return res.status(200).json({
        message: "Institution logo removed successfully",
        data: result,
      });
    } catch (error) {
      logger.error("Error removing institution logo:", error);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message: error.message || "Error removing institution logo.",
        });
      }
    }
  }

  /**
   * Upload institution signature (admin only)
   */
  async uploadInstitutionSignature(req, res, next) {
    try {
      const { userId } = req.params;

      if (!req.file) {
        return res.status(400).json({
          message: "no file signature provided.",
        });
      }

      // Build relative path for signature
      const signaturePath = `/signatures/${req.file.filename}`;

      const result = await userService.updateInstitutionProfile(userId, {
        customization: {
          signature: signaturePath,
        },
      });

      return res.status(200).json({
        message: "Institution signature uploaded successfully",
        data: {
          institution: result,
          signaturePath: signaturePath,
        },
      });
    } catch (error) {
      logger.error("Error uploading institution signature:", error);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message: error.message || "Error uploading institution signature.",
        });
      }
    }
  }

  /**
   * Remove institution signature (admin only)
   */
  async removeInstitutionSignature(req, res, next) {
    try {
      const { userId } = req.params;

      const result = await userService.updateInstitutionProfile(userId, {
        signatureAction: "remove",
      });

      return res.status(200).json({
        message: "Institution signature removed successfully",
        data: result,
      });
    } catch (error) {
      logger.error("Error removing institution signature:", error);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message: error.message || "Error removing institution signature.",
        });
      }
    }
  }

  /**
   * Upload user avatar
   */
  async uploadUserAvatar(req, res, next) {
    try {
      const { userId } = req.params;

      if (!req.file) {
        return res.status(400).json({
          message: "No avatar file provided.",
        });
      }

      // Build relative path for avatar
      const avatarPath = `/uploads/${req.file.filename}`;

      // Update user avatar using MongoDB ID directly
      const result = await userService.updateUserById(userId, {
        avatar: avatarPath,
      });

      return res.status(200).json({
        message: "User avatar uploaded successfully",
        data: {
          user: result,
          avatarPath: avatarPath,
        },
      });
    } catch (error) {
      logger.error("Error uploading user avatar:", error);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message: error.message || "Error uploading user avatar.",
        });
      }
    }
  }

  /**
   * Remove user avatar
   */
  async removeUserAvatar(req, res, next) {
    try {
      const { userId } = req.params;

      // Update user avatar using MongoDB ID directly
      const result = await userService.updateUserById(userId, {
        avatar: "",
      });

      return res.status(200).json({
        message: "User avatar removed successfully",
        data: result,
      });
    } catch (error) {
      logger.error("Error removing user avatar:", error);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message: error.message || "Error removing user avatar.",
        });
      }
    }
  }

  /**
   * Get profile completion status for a user
   */
  async getProfileCompletionStatus(req, res, next) {
    try {
      const { userId } = req.params;
      const lang = req.lang || "en"; // Get language from request, default to English

      const result = await userService.getProfileCompletionStatus(userId, lang);

      return res.status(200).json({
        message: "Profile completion status retrieved successfully",
        data: result,
      });
    } catch (error) {
      logger.error("Error getting profile completion status:", error);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message: error.message || "Error getting profile completion status.",
        });
      }
    }
  }
}

module.exports = new UserController();
