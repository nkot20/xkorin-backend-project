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

      // Retrieve the user by ID via the UserRepository
      const user = await UserRepository.getUserById(userId);

      if (!user) {
        throw new UserNotFoundError();
      }

      // Retrieve the user-related information via the UsagerRepository
      const usager = await UsagerRepository.getUsagerByUserId(userId);
      if (!usager) {
        return res.status(404).json({
          message: "No Usager information found for the user.",
        });
      }

      // Retrieve the user-company relationship via the UsagerCompanyRepository
      const userCompany = await UsagerCompanyRepository.getByUsagerId(
        usager._id
      );
      if (!userCompany) {
        return res.status(404).json({
          message: "User is not associated with any company.",
        });
      }

      // Retrieve company information via the CompanyRepository
      const company = await CompanyRepository.getCompany(userCompany.company);
      if (!company) {
        return res.status(404).json({
          message: "Company information not found.",
        });
      }

      // Create combined user data for eligibility validation compatibility
      const combinedUserData = {
        ...user.toObject(),
        ...usager.toObject(),
      };

      // Remove sensitive fields from combined data
      delete combinedUserData.password;
      delete combinedUserData.salt;
      delete combinedUserData.resetToken;
      delete combinedUserData.resetTokenExpiration;
      delete combinedUserData.validationToken;
      delete combinedUserData.validationExpirationToken;

      // Return the combined information with both separate and combined formats
      return res.status(200).json({
        user,
        usager,
        company,
        // Add combined data for eligibility criteria validation compatibility
        combinedUserData,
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
          message: "User or Keycloak ID not found.",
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
