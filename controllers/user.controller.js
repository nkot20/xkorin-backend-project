const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const UserCompanyNotFoundError = require("../exceptions/UserCompanyNotFoundError");
const UserNotFoundError = require("../exceptions/UserNotFoundError");
const {
  UserOrganizationNotFoundError,
  UserOrganizationUnsupportedTypeError,
  UserOrganizationUserUpdateFailedError,
  UserOrganizationOrgUpdateFailedError,
  UserOrganizationRelationUpdateFailedError,
  UserOrganizationInvalidProfilError,
  UserOrganizationInvalidSubCategoryError,
  UserOrganizationOrgNotFoundError,
} = require("../exceptions/userOrganization");
const logger = require("../logger");
const CompanyRepository = require("../repositories/CompanyRepository");
const UsagerCompanyRepository = require("../repositories/UsagerCompanyRepository");
const userCompanyRepository = require("../repositories/UsagerCompanyRepository");
const UsagerRepository = require("../repositories/UsagerRepository");
const UserRepository = require("../repositories/UserRepository");
const SubCategoryRepository = require("../repositories/SubCategoryRepository");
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
      const lang = req.lang || req.headers['accept-language']?.split(',')[0]?.split('-')[0] || 'en';

      // Retrieve user by ID
      const User = require("../models/User");
      const user = await User.findById(userId);

      if (!user) {
        throw new UserNotFoundError();
      }

      // Retrieve user-organization relationship via UserOrganisation and populate profil_id and subCategoryId
      const userOrganisation = await UserOrganisation.findOne({
        user_id: userId,
      })
      .populate('profil_id', '_id fr en')
      .populate({
        path: 'subCategoryId',
        select: '_id fr en label categoryId profilId',
        populate: {
          path: 'profilId',
          select: '_id fr en'
        }
      });

      if (!userOrganisation) {
        return res.status(404).json({
          message: "User not associated with an organization.",
        });
      }

      let organizationData = null;

      // First try to find the organization in the base Organization model
      organizationData = await Organization.findById(
        userOrganisation.organisation_id
      );

      // If not found in base model and user has specific type, try specialized models
      if (!organizationData) {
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
        }
      }

      if (!organizationData) {
        return res.status(404).json({
          message: "Organization information not found.",
        });
      }

      // Retrieve subcategory from UserOrganisation
      let subCategory = null;
      if (userOrganisation.subCategoryId) {
        subCategory = userOrganisation.subCategoryId;
        logger.info(`Found subcategory: ${JSON.stringify(subCategory)}`);
      } else {
        logger.info('No subcategory associated with this user-organization relationship');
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

      // Remove profil_id from user since it's now in UserOrganisation
      delete cleanedUser.profil_id;

      // Transform profil from userOrganisation
      const transformedProfil = userOrganisation.profil_id ? {
        _id: userOrganisation.profil_id._id,
        label: userOrganisation.profil_id[lang] || userOrganisation.profil_id.en || userOrganisation.profil_id.fr
      } : null;

      // Transform subcategory to show only the label in the requested language
      const transformedSubCategory = subCategory ? {
        _id: subCategory._id,
        label: subCategory[lang] || subCategory.en || subCategory.fr || subCategory.label,
        categoryId: subCategory.categoryId,
        profil: subCategory.profilId ? {
          _id: subCategory.profilId._id,
          label: subCategory.profilId[lang] || subCategory.profilId.en || subCategory.profilId.fr
        } : null
      } : null;

      // Structure the response for better frontend usage
      const response = {
        // User information (cleaned)
        user: cleanedUser,

        // Organization information
        organization: {
          _id: organizationData._id,
          self_organization: organizationData.self_organization,
          legalName: organizationData.legalName,
          commercialName: organizationData.commercialName,
          acronym: organizationData.acronym,
          address: organizationData.address,
          email: organizationData.email,
          phone: organizationData.phone,
          websiteUrl: organizationData.websiteUrl,
          logoUrl: organizationData.logoUrl,
          description: organizationData.description,
          registrationNumber: organizationData.registrationNumber,
          taxId: organizationData.taxId,
          foundingDate: organizationData.foundingDate,
          status: organizationData.status,
          createdAt: organizationData.createdAt,
          updatedAt: organizationData.updatedAt,
        },

        // User-Organization relationship
        userOrganisation: {
          _id: userOrganisation._id,
          organisation_id: userOrganisation.organisation_id,
          user_id: userOrganisation.user_id,
          function: userOrganisation.function,
          role: userOrganisation.role,
          status: userOrganisation.status,
          created_date: userOrganisation.created_date,
          updated_date: userOrganisation.updated_date,
          createdAt: userOrganisation.createdAt,
          updatedAt: userOrganisation.updatedAt,
          profil_id: userOrganisation.profil_id?._id || userOrganisation.profil_id,
          subCategoryId: userOrganisation.subCategoryId?._id || userOrganisation.subCategoryId,
        },

        // Profil information from UserOrganisation
        profil: transformedProfil,

        // SubCategory associated with user-organization
        subCategory: transformedSubCategory,

        // Combined data for compatibility (without populated organisation_id to avoid duplication)
        combinedUserData: {
          ...cleanedUser,
          profil: transformedProfil,
          subCategory: transformedSubCategory,
          organization: {
            _id: organizationData._id,
            self_organization: organizationData.self_organization,
            legalName: organizationData.legalName,
            commercialName: organizationData.commercialName,
            acronym: organizationData.acronym,
            address: organizationData.address,
            email: organizationData.email,
            phone: organizationData.phone,
            websiteUrl: organizationData.websiteUrl,
            logoUrl: organizationData.logoUrl,
            description: organizationData.description,
            registrationNumber: organizationData.registrationNumber,
            taxId: organizationData.taxId,
            foundingDate: organizationData.foundingDate,
            status: organizationData.status,
            createdAt: organizationData.createdAt,
            updatedAt: organizationData.updatedAt,
          },
          userOrganisation: {
            function: userOrganisation.function,
            role: userOrganisation.role,
            status: userOrganisation.status,
            profil_id: userOrganisation.profil_id?._id || userOrganisation.profil_id,
            subCategoryId: userOrganisation.subCategoryId?._id || userOrganisation.subCategoryId,
          },
        },
      };

      return res.status(200).json(response);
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

      // Filter updates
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

  async updateUserAndInstitution(req, res, next) {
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

      // Verify that the user is of type institution
      if (user.type !== "institution") {
        return res.status(400).json({
          message: "This route is only for users of type institution.",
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
      ];

      const institutionFields = [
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
        "type",
        "champ",
        "missionStatement",
        "visionStatement",
        "fundingSources",
        "geographicScope",
        "isNonProfit",
      ];

      const userOrganisationFields = ["function", "role"];

      const userUpdates = {};
      const institutionUpdates = {};
      const userOrgUpdates = {};

      // Filter updates
      Object.keys(updates).forEach((key) => {
        if (userFields.includes(key)) {
          userUpdates[key] = updates[key];
        } else if (institutionFields.includes(key)) {
          institutionUpdates[key] = updates[key];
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

      // Update institution if necessary
      if (Object.keys(institutionUpdates).length > 0) {
        try {
          await Institution.findByIdAndUpdate(
            userOrganisation.organisation_id,
            institutionUpdates,
            { new: true }
          );
        } catch (error) {
          logger.error("Error updating institution:", error);
          return res.status(500).json({
            message: "Error updating institution.",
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
          logger.warn(
            "Failed to update Keycloak (non blocking):",
            keycloakError.message
          );
        }
      }

      // Retrieve updated data
      const updatedUser = await UserRepository.getUserById(userId);
      const updatedInstitution = await Institution.findById(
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
        message: "User and institution updated successfully",
        data: {
          user: cleanedUser,
          institution: updatedInstitution,
          userOrganisation: updatedUserOrg,
        },
      });
    } catch (error) {
      logger.error("Error updating user/institution:", error);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message: error.message || "Error updating user/institution.",
        });
      }
    }
  }

  /**
   * Update user and related organization (company or institution) using a single route
   */
  async updateUserAndOrganization(req, res, next) {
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
        throw new UserNotFoundError();
      }

      // Retrieve user-organization relationship
      logger.info(`Search for UserOrganisation for userId: ${userId}`);
      let userOrganisation = await UserOrganisation.findOne({
        user_id: userId,
      });

      if (!userOrganisation) {
        logger.warn(`No UserOrganisation found for userId: ${userId}`);
        throw new UserOrganizationNotFoundError();
      }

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
      ];

      // Organization fields depend on user.type
      const isCompany = user.type === "company";
      const isInstitution = user.type === "institution";

      if (!isCompany && !isInstitution) {
        throw new UserOrganizationUnsupportedTypeError();
      }

      const organizationFields = isCompany
        ? [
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
          ]
        : [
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
            "type",
            "champ",
            "missionStatement",
            "visionStatement",
            "fundingSources",
            "geographicScope",
            "isNonProfit",
          ];

      const userOrganisationFields = ["function", "role", "profil_id", "subCategoryId"];

      const userUpdates = {};
      const orgUpdates = {};
      const userOrgUpdates = {};

      // Filter updates
      Object.keys(updates).forEach((key) => {
        if (key === "organizationEmail") {
          // Map organizationEmail to email for the organization
          orgUpdates["email"] = updates[key];
        } else if (userFields.includes(key)) {
          userUpdates[key] = updates[key];
        } else if (organizationFields.includes(key)) {
          orgUpdates[key] = updates[key];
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
            throw new UserNotFoundError();
          }

          logger.info(`User ${userId} updated successfully`);
        } catch (error) {
          logger.error("Error updating user:", error);
          throw new UserOrganizationUserUpdateFailedError();
        }
      }

      // Update organization if necessary
      if (Object.keys(orgUpdates).length > 0) {
        try {
          // Try to update in the base Organization model first
          let orgUpdateResult = await Organization.findByIdAndUpdate(
            userOrganisation.organisation_id,
            orgUpdates,
            { new: true }
          );

          // If not found in base model, try specialized models
          if (!orgUpdateResult) {
            if (isCompany) {
              orgUpdateResult = await Company.findByIdAndUpdate(
                userOrganisation.organisation_id,
                orgUpdates,
                { new: true }
              );
            } else if (isInstitution) {
              orgUpdateResult = await Institution.findByIdAndUpdate(
                userOrganisation.organisation_id,
                orgUpdates,
                { new: true }
              );
            }
          }

          if (!orgUpdateResult) {
            logger.warn(`Organization ${userOrganisation.organisation_id} not found for update`);
            throw new UserOrganizationOrgNotFoundError();
          }
        } catch (error) {
          logger.error("Error updating organization:", error);
          if (error instanceof CustomError) {
            throw error;
          }
          throw new UserOrganizationOrgUpdateFailedError();
        }
      }

      // Update user-organization relationship if necessary
      if (Object.keys(userOrgUpdates).length > 0) {
        try {
          // Validate profil_id if provided
          if (userOrgUpdates.profil_id) {
            const Profil = require("../models/Profil");
            const validProfil = await Profil.findById(userOrgUpdates.profil_id).select("_id");

            if (!validProfil) {
              logger.warn(`Invalid profil_id ${userOrgUpdates.profil_id} for userId: ${userId}`);
              throw new UserOrganizationInvalidProfilError();
            }
          }

          // Validate subCategoryId if provided
          if (userOrgUpdates.subCategoryId) {
            const SubCategory = require("../models/SubCategory");
            const validSubCategory = await SubCategory.findById(userOrgUpdates.subCategoryId).select("_id profilId");

            if (!validSubCategory) {
              logger.warn(`Invalid subCategoryId ${userOrgUpdates.subCategoryId} for userId: ${userId}`);
              throw new UserOrganizationInvalidSubCategoryError();
            }

            // Auto-sync profil_id with the subcategory's profilId if not explicitly provided
            if (!userOrgUpdates.profil_id && validSubCategory.profilId) {
              userOrgUpdates.profil_id = validSubCategory.profilId;
              logger.info(`Auto-syncing profil_id to ${validSubCategory.profilId} from subCategoryId`);
            }
          }

          await UserOrganisation.findByIdAndUpdate(
            userOrganisation._id,
            userOrgUpdates,
            { new: true }
          );
        } catch (error) {
          logger.error("Error updating user-organization relationship:", error);
          if (error instanceof CustomError) {
            throw error;
          }
          throw new UserOrganizationRelationUpdateFailedError();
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
          logger.warn(
            "Failed to update Keycloak (non blocking):",
            keycloakError.message
          );
        }
      }

      // Retrieve updated data
      const lang = req.lang || req.headers['accept-language']?.split(',')[0]?.split('-')[0] || 'en';
      const User = require("../models/User");
      const updatedUser = await User.findById(userId);

      // First try to find the organization in the base Organization model
      let updatedOrganization = await Organization.findById(userOrganisation.organisation_id);

      // If not found in base model, try specialized models
      if (!updatedOrganization) {
        updatedOrganization = isCompany
          ? await Company.findById(userOrganisation.organisation_id)
          : await Institution.findById(userOrganisation.organisation_id);
      }

      // Populate profil_id and subCategoryId in UserOrganisation
      const updatedUserOrg = await UserOrganisation.findById(
        userOrganisation._id
      )
      .populate('profil_id', '_id fr en')
      .populate({
        path: 'subCategoryId',
        select: '_id fr en label categoryId profilId',
        populate: {
          path: 'profilId',
          select: '_id fr en'
        }
      });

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

      // Remove profil_id from user since it's now in UserOrganisation
      delete cleanedUser.profil_id;

      // Transform profil from userOrganisation
      const transformedProfil = updatedUserOrg.profil_id ? {
        _id: updatedUserOrg.profil_id._id,
        label: updatedUserOrg.profil_id[lang] || updatedUserOrg.profil_id.en || updatedUserOrg.profil_id.fr
      } : null;

      // Transform subcategory
      const transformedSubCategory = updatedUserOrg.subCategoryId ? {
        _id: updatedUserOrg.subCategoryId._id,
        label: updatedUserOrg.subCategoryId[lang] || updatedUserOrg.subCategoryId.en || updatedUserOrg.subCategoryId.fr || updatedUserOrg.subCategoryId.label,
        categoryId: updatedUserOrg.subCategoryId.categoryId,
        profil: updatedUserOrg.subCategoryId.profilId ? {
          _id: updatedUserOrg.subCategoryId.profilId._id,
          label: updatedUserOrg.subCategoryId.profilId[lang] || updatedUserOrg.subCategoryId.profilId.en || updatedUserOrg.subCategoryId.profilId.fr
        } : null
      } : null;

      // Clean userOrganisation to only include IDs (not populated objects)
      const cleanedUserOrg = {
        _id: updatedUserOrg._id,
        organisation_id: updatedUserOrg.organisation_id,
        user_id: updatedUserOrg.user_id,
        function: updatedUserOrg.function,
        role: updatedUserOrg.role,
        status: updatedUserOrg.status,
        created_date: updatedUserOrg.created_date,
        updated_date: updatedUserOrg.updated_date,
        createdAt: updatedUserOrg.createdAt,
        updatedAt: updatedUserOrg.updatedAt,
        profil_id: updatedUserOrg.profil_id?._id || updatedUserOrg.profil_id,
        subCategoryId: updatedUserOrg.subCategoryId?._id || updatedUserOrg.subCategoryId
      };

      return res.status(200).json({
        message: isCompany
          ? "User and company updated successfully"
          : "User and institution updated successfully",
        data: {
          user: cleanedUser,
          organization: updatedOrganization,
          userOrganisation: cleanedUserOrg,
          profil: transformedProfil,
          subCategory: transformedSubCategory,
        },
      });
    } catch (error) {
      logger.error("Error updating user/organization:", error);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message: error.message || "Error updating user/organization.",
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
