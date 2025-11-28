const userRepository = require("../repositories/UserRepository");
const KeycloakService = require("./keycloakService");
const UserNotFoundError = require("../exceptions/UserNotFoundError");
const ServerInternalError = require("../exceptions/ServerInternalError");
const ValidationError = require("../exceptions/ValidationError"); // Custom error for invalid data
const InvalidLocationError = require("../exceptions/usager/InvalidLocationError");
const UserRepository = require("../repositories/UserRepository");
const InstitutionRepository = require("../repositories/InstitutionRepository");
// Legacy repositories - deprecated, use new User/Organization structure instead
const UsagerRepository = require("../repositories/UsagerRepository");
const EmployeeRepository = require("../repositories/EmployeeRepository");
const UserNotEmployeeError = require("../exceptions/UserNotEmployeeError");
const AccessDeniedAdminRequiredError = require("../exceptions/AccessDeniedAdminRequiredError");
const InstitutionNotFoundForEmployeeError = require("../exceptions/InstitutionNotFoundForEmployeeError");
const logger = require("../logger");

class UserService {
  async updateUser(keycloakId, updates) {
    if (!keycloakId) {
      // This could also be a ValidationError or custom domain error
      throw new Error("Keycloak ID is required.");
    }

    // 1. Check if user exists
    const user = await userRepository.getUserByKeycloakId(keycloakId);
    if (!user) {
      throw new UserNotFoundError(); // domain error if not found
    }

    // 2. Maybe some domain checks, filtering allowed fields, etc.
    const allowedFields = [
      "email",
      "name",
      "status",
      "avatar",
      "role",
      "isValided",
      "alreadyLogin",
    ];
    const filteredUpdates = {};
    allowedFields.forEach((field) => {
      if (updates[field] !== undefined) {
        filteredUpdates[field] = updates[field];
      }
    });

    // 3. Update Keycloak if necessary
    const dataKeycloak = {};
    if (filteredUpdates.email) {
      dataKeycloak.email = filteredUpdates.email;
    }
    if (filteredUpdates.name) {
      dataKeycloak.firstName = filteredUpdates.name;
    }

    if (Object.keys(dataKeycloak).length > 0) {
      try {
        const adminAccessToken = await KeycloakService.getAdminAccessToken();
        await KeycloakService.updateUserInKeycloak(
          keycloakId,
          dataKeycloak,
          adminAccessToken
        );
      } catch (error) {
        throw new ServerInternalError("Failed to update user in Keycloak.");
      }
    }

    // 4. Update in MongoDB
    try {
      const updatedUser = await userRepository.updateUser(
        user._id,
        filteredUpdates
      );
      return updatedUser;
    } catch (error) {
      throw new ServerInternalError("Failed to update user in the database.");
    }
  }

  /**
   * Update user by MongoDB ID (without Keycloak sync for avatar updates)
   * @param {string} userId - MongoDB user ID
   * @param {Object} updates - Data to update
   * @returns {Object} Updated user data
   */
  async updateUserById(userId, updates) {
    if (!userId) {
      throw new Error("User ID is required.");
    }

    // 1. Check if user exists
    const user = await UserRepository.getUserById(userId);
    if (!user) {
      throw new UserNotFoundError();
    }

    // 2. Filter allowed fields
    const allowedFields = [
      "email",
      "name",
      "status",
      "avatar",
      "role",
      "isValided",
      "alreadyLogin",
    ];
    const filteredUpdates = this.filterAllowedFields(updates, allowedFields);

    // 3. Update Keycloak if necessary (but not for avatar-only updates)
    if (filteredUpdates.email || filteredUpdates.name) {
      const dataKeycloak = {};
      if (filteredUpdates.email) {
        dataKeycloak.email = filteredUpdates.email;
      }
      if (filteredUpdates.name) {
        dataKeycloak.firstName = filteredUpdates.name;
      }

      if (user.keycloakId && Object.keys(dataKeycloak).length > 0) {
        try {
          const adminAccessToken = await KeycloakService.getAdminAccessToken();
          await KeycloakService.updateUserInKeycloak(
            user.keycloakId,
            dataKeycloak,
            adminAccessToken
          );
        } catch (error) {
          logger.error("Failed to update user in Keycloak:", error);
          // Don't throw error for avatar updates, just log it
          if (!updates.avatar) {
            throw new ServerInternalError("Failed to update user in Keycloak.");
          }
        }
      }
    }

    // 4. Update in MongoDB
    try {
      const updatedUser = await userRepository.updateUser(
        userId,
        filteredUpdates
      );
      return updatedUser;
    } catch (error) {
      throw new ServerInternalError("Failed to update user in the database.");
    }
  }

  /**
   * @deprecated This method uses the old Usager model which has been replaced by User + UserOrganisation + Organization
   * Use the new updateUser method with appropriate organization updates instead
   */
  async updateUserAndUsager(keycloakId, updates, userId) {
    if (!keycloakId) {
      throw new Error("Keycloak ID is required.");
    }

    // Legacy method - this should be migrated to use new User/Organization structure
    logger.warn(
      "updateUserAndUsager is deprecated. Please use the new User/Organization structure."
    );

    try {
      // Retrieve user and usager in parallel
      const [user, usager] = await Promise.all([
        UsagerRepository.getUserByKeycloakId(keycloakId),
        UsagerRepository.getUsagerByUserId(userId), // Assuming updates.userId holds the user reference
      ]);

      if (!user) {
        throw new UserNotFoundError();
      }

      // Validate location data if provided
      if (updates.location) {
        this.validateLocation(updates.location);
      }

      // Filter updates for user and usager
      const allowedFields = {
        user: [
          "email",
          "name",
          "status",
          "avatar",
          "role",
          "isValided",
          "alreadyLogin",
        ],
        usager: [
          "matrimonial_status",
          "level_of_education",
          "mobile_no",
          "birthdate",
          "gender",
          "location",
          "function",
        ],
      };

      const filteredUpdates = {
        user: this.filterAllowedFields(updates, allowedFields.user),
        usager: this.filterAllowedFields(updates, allowedFields.usager),
      };

      // Update Keycloak if required
      if (filteredUpdates.user.email || filteredUpdates.user.name) {
        await this.updateKeycloak(keycloakId, {
          email: filteredUpdates.user.email,
          firstName: filteredUpdates.user.name,
        });
      }

      // Update user and usager in parallel
      const [updatedUser, updatedUsager] = await Promise.all([
        userRepository.updateUser(user._id, filteredUpdates.user),
        usager
          ? UsagerRepository.updateUsager(usager._id, filteredUpdates.usager)
          : null,
      ]);

      // Return updated data
      return {
        user: updatedUser,
        usager: updatedUsager,
      };
    } catch (error) {
      throw error;
    }
  }

  // Helper method to filter allowed fields
  filterAllowedFields(updates, allowedFields) {
    return Object.keys(updates).reduce((filtered, field) => {
      if (allowedFields.includes(field) && updates[field] !== undefined) {
        filtered[field] = updates[field];
      }
      return filtered;
    }, {});
  }

  // Helper method to update Keycloak
  async updateKeycloak(keycloakId, data) {
    if (Object.keys(data).length > 0) {
      try {
        const adminAccessToken = await KeycloakService.getAdminAccessToken();
        await KeycloakService.updateUserInKeycloak(
          keycloakId,
          data,
          adminAccessToken
        );
      } catch (error) {
        throw new ServerInternalError("Failed to update Keycloak.");
      }
    }
  }

  // Helper method to validate location data
  validateLocation(location) {
    try {
      // If location is provided, validate its structure
      if (location && typeof location === "object") {
        // If coordinates are provided, validate them
        if (location.coordinates && location.coordinates.coordinates) {
          const coords = location.coordinates.coordinates;

          if (!Array.isArray(coords) || coords.length !== 2) {
            throw new InvalidLocationError(
              "The coordinates must be an array of 2 elements [longitude, latitude]"
            );
          }

          const [longitude, latitude] = coords;

          if (typeof longitude !== "number" || typeof latitude !== "number") {
            throw new InvalidLocationError(
              "Longitude and latitude must be numbers"
            );
          }

          if (longitude < -180 || longitude > 180) {
            throw new InvalidLocationError(
              "Longitude must be between -180 and 180"
            );
          }

          if (latitude < -90 || latitude > 90) {
            throw new InvalidLocationError(
              "Latitude must be between -180 and 180"
            );
          }
        }

        // Validate name if provided
        if (location.name && typeof location.name !== "string") {
          throw new InvalidLocationError("The location name must be a string");
        }
      }
    } catch (error) {
      if (error instanceof InvalidLocationError) {
        throw error;
      }
      throw new InvalidLocationError("Invalid location format");
    }
  }

  /**
   * Update institution profile (admin only)
   * @deprecated This method uses the old Employee model. Use the new User/Organization structure instead
   * @param {string} userId - ID of the user making the request
   * @param {Object} updates - Institution data to update
   * @returns {Object} Updated institution data
   */
  async updateInstitutionProfile(userId, updates) {
    // Legacy method - this should be migrated to use new User/Organization structure
    logger.warn(
      "updateInstitutionProfile is deprecated. Please use the new User/Organization structure."
    );

    try {
      // Check if user is an employee and admin
      const employee = await EmployeeRepository.getEmployeeByUserId(userId);
      if (!employee) {
        throw new UserNotEmployeeError();
      }

      if (!employee.isAdmin) {
        throw new AccessDeniedAdminRequiredError();
      }

      // Get the institution
      const institution = await InstitutionRepository.findById(
        employee.institutionId._id
      );
      if (!institution) {
        throw new InstitutionNotFoundForEmployeeError();
      }

      // Filter allowed fields for institution update
      const allowedFields = [
        "name",
        "email",
        "phoneNumber",
        "address",
        "customization",
        "description",
        "type",
        "status",
      ];

      const filteredUpdates = this.filterAllowedFields(updates, allowedFields);

      // Special management for logo and signature actions
      if (updates.logoAction) {
        if (updates.logoAction === "remove") {
          // Remove logo
          filteredUpdates.customization = {
            ...filteredUpdates.customization,
            logo: "",
          };
        }
        // For 'change', the new logo will be in updates.customization.logo
      }

      if (updates.signatureAction) {
        if (updates.signatureAction === "remove") {
          // Remove signature
          filteredUpdates.customization = {
            ...filteredUpdates.customization,
            signature: "",
          };
        }
        // For 'change', the new signature will be in updates.customization.signature
      }

      // Ensure customization is well structured
      if (filteredUpdates.customization) {
        const currentCustomization = institution.customization || {};
        filteredUpdates.customization = {
          logo:
            filteredUpdates.customization.logo !== undefined
              ? filteredUpdates.customization.logo
              : currentCustomization.logo,
          signature:
            filteredUpdates.customization.signature !== undefined
              ? filteredUpdates.customization.signature
              : currentCustomization.signature,
        };
      }

      // Update institution
      await InstitutionRepository.update(institution._id, filteredUpdates);

      // Return updated institution
      const updatedInstitution = await InstitutionRepository.findById(
        institution._id
      );
      return updatedInstitution;
    } catch (error) {
      logger.error("Error updating institution profile:", error);
      throw error;
    }
  }

  /**
   * Get institution profile with employee info
   * @deprecated This method uses the old Employee model. Use the new User/Organization structure instead
   * @param {string} userId - ID of the user
   * @returns {Object} Institution and employee data
   */
  async getInstitutionProfile(userId) {
    // Legacy method - this should be migrated to use new User/Organization structure
    logger.warn(
      "getInstitutionProfile is deprecated. Please use the new User/Organization structure."
    );

    try {
      // Get employee data with institution populated
      const employee = await EmployeeRepository.getEmployeeByUserId(userId);
      if (!employee) {
        throw new UserNotEmployeeError();
      }

      // Get user data
      const user = await UserRepository.getUserById(userId);
      if (!user) {
        throw new UserNotFoundError();
      }

      return {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          status: user.status,
        },
        employee: {
          _id: employee._id,
          isAdmin: employee.isAdmin,
        },
        institution: employee.institutionId,
      };
    } catch (error) {
      logger.error("Error getting institution profile:", error);
      throw error;
    }
  }

  /**
   * Update employee profile (basic user info + employee specific data)
   * @deprecated This method uses the old Employee model. Use the new User/Organization structure instead
   * @param {string} keycloakId - Keycloak ID of the user
   * @param {string} userId - User ID
   * @param {Object} updates - Data to update
   * @returns {Object} Updated user and employee data
   */
  async updateEmployeeProfile(keycloakId, userId, updates) {
    // Legacy method - this should be migrated to use new User/Organization structure
    logger.warn(
      "updateEmployeeProfile is deprecated. Please use the new User/Organization structure."
    );

    try {
      // Get employee to verify user is an employee
      const employee = await EmployeeRepository.getEmployeeByUserId(userId);
      if (!employee) {
        throw new UserNotEmployeeError();
      }

      // Separate user updates from employee updates
      const allowedUserFields = ["name", "email", "avatar"];
      const allowedEmployeeFields = [
        "isAdmin",
        "address",
        "function",
        "institutionId",
      ];

      const userUpdates = this.filterAllowedFields(updates, allowedUserFields);
      const employeeUpdates = this.filterAllowedFields(
        updates,
        allowedEmployeeFields
      );

      // Initialize results object
      const results = {};

      // Update user data if there are user fields to update
      if (Object.keys(userUpdates).length > 0) {
        results.user = await this.updateUser(keycloakId, userUpdates);
      } else {
        // Get current user data
        const user = await UserRepository.getUserById(userId);
        results.user = user;
      }

      // Update employee data if there are employee fields to update
      if (Object.keys(employeeUpdates).length > 0) {
        results.employee = await EmployeeRepository.updateEmployeeByUserId(
          userId,
          employeeUpdates
        );
      } else {
        results.employee = employee;
      }

      return results;
    } catch (error) {
      logger.error("Error updating employee profile:", error);
      throw error;
    }
  }

  /**
   * Get profile completion status for a user
   * @param {string} userId - User ID
   * @param {string} lang - Language preference (en/fr)
   * @returns {Object} Profile completion status
   */
  async getProfileCompletionStatus(userId, lang = "en") {
    try {
      // Get user data
      const User = require("../models/User");
      const user = await User.findById(userId);
      if (!user) {
        throw new UserNotFoundError();
      }

      // Get user organization relationship
      const UserOrganisation = require("../models/UserOrganisation");
      const Organization = require("../models/Organization");

      const userOrganisation = await UserOrganisation.findOne({
        user_id: userId,
        status: "active",
      })
        .populate("organisation_id")
        .populate({
          path: "subCategoryId",
          populate: {
            path: "profilId",
            select: "_id fr en label"
          }
        });

      if (userOrganisation && userOrganisation.organisation_id) {
        // User has organization - check user type to determine calculation method
        if (user.type === "company") {
          return this.calculateCompanyProfileCompletion(
            user,
            userOrganisation,
            userOrganisation.organisation_id,
            lang
          );
        } else if (user.type === "institution") {
          return this.calculateInstitutionProfileCompletion(
            user,
            userOrganisation,
            userOrganisation.organisation_id,
            lang
          );
        }
      }

      // Fallback to basic user profile completion
      return this.calculateBasicUserProfileCompletion(user, lang);
    } catch (error) {
      logger.error("Error getting profile completion status:", error);
      throw error;
    }
  }

  /**
   * Calculate profile completion for institution
   * @param {Object} user - User data
   * @param {Object} userOrganisation - UserOrganisation data
   * @param {Object} organization - Organization data
   * @param {string} lang - Language preference (en/fr)
   * @returns {Object} Completion status
   */
  calculateInstitutionProfileCompletion(
    user,
    userOrganisation,
    organization,
    lang = "en"
  ) {
    const requiredFields = {
      // User required fields
      name: user.name,
      email: user.email,
      // Organization required fields
      legalName: organization.legalName,
      address:
        organization.address?.rue ||
        organization.address?.city ||
        organization.address?.country,
      phone: organization.phone,
      // UserOrganisation required fields
      function: userOrganisation.function,
    };

    const optionalFields = {
      // User optional fields
      avatar: user.avatar,
      mobile_no: user.mobile_no,
      gender: user.gender,
      country_code: user.country_code,
      // Organization optional fields
      commercialName: organization.commercialName,
      acronym: organization.acronym,
      websiteUrl: organization.websiteUrl,
      logoUrl: organization.logoUrl,
      description: organization.description,
      registrationNumber: organization.registrationNumber,
      taxId: organization.taxId,
      foundingDate: organization.foundingDate,
      // UserOrganisation optional fields
      role: userOrganisation.role,
      profil_id: userOrganisation.subCategoryId && userOrganisation.subCategoryId.profilId ? userOrganisation.subCategoryId.profilId : null,
    };

    const requiredCount = Object.keys(requiredFields).length;
    const requiredCompleted = Object.values(requiredFields).filter(
      (value) => value !== null && value !== undefined && value !== ""
    ).length;

    const optionalCount = Object.keys(optionalFields).length;
    const optionalCompleted = Object.values(optionalFields).filter(
      (value) => value !== null && value !== undefined && value !== ""
    ).length;

    const totalFields = requiredCount + optionalCount;
    const completedFields = requiredCompleted + optionalCompleted;
    const completionPercentage = Math.round(
      (completedFields / totalFields) * 100
    );

    const missingRequired = Object.keys(requiredFields).filter(
      (key) => !requiredFields[key] || requiredFields[key] === ""
    );

    const missingOptional = Object.keys(optionalFields).filter(
      (key) => !optionalFields[key] || optionalFields[key] === ""
    );

    return {
      userType: "institution",
      isComplete: missingRequired.length === 0,
      completionPercentage,
      totalFields,
      completedFields,
      requiredFields: {
        total: requiredCount,
        completed: requiredCompleted,
        missing: missingRequired,
      },
      optionalFields: {
        total: optionalCount,
        completed: optionalCompleted,
        missing: missingOptional,
      },
      recommendations: this.getInstitutionRecommendations(
        missingRequired,
        missingOptional,
        lang
      ),
    };
  }

  /**
   * Calculate profile completion for company
   * @param {Object} user - User data
   * @param {Object} userOrganisation - UserOrganisation data
   * @param {Object} organization - Organization data
   * @param {string} lang - Language preference (en/fr)
   * @returns {Object} Completion status
   */
  calculateCompanyProfileCompletion(
    user,
    userOrganisation,
    organization,
    lang = "en"
  ) {
    const requiredFields = {
      // User required fields
      name: user.name,
      email: user.email,
      // Organization required fields
      legalName: organization.legalName,
      address:
        organization.address?.rue ||
        organization.address?.city ||
        organization.address?.country,
      phone: organization.phone,
      // UserOrganisation required fields
      function: userOrganisation.function,
    };

    const optionalFields = {
      // User optional fields
      avatar: user.avatar,
      mobile_no: user.mobile_no,
      gender: user.gender,
      country_code: user.country_code,
      // Organization optional fields
      commercialName: organization.commercialName,
      acronym: organization.acronym,
      websiteUrl: organization.websiteUrl,
      logoUrl: organization.logoUrl,
      description: organization.description,
      registrationNumber: organization.registrationNumber,
      taxId: organization.taxId,
      foundingDate: organization.foundingDate,
      // UserOrganisation optional fields
      role: userOrganisation.role,
      profil_id: userOrganisation.subCategoryId && userOrganisation.subCategoryId.profilId ? userOrganisation.subCategoryId.profilId : null,
    };

    const requiredCount = Object.keys(requiredFields).length;
    const requiredCompleted = Object.values(requiredFields).filter(
      (value) => value !== null && value !== undefined && value !== ""
    ).length;

    const optionalCount = Object.keys(optionalFields).length;
    const optionalCompleted = Object.values(optionalFields).filter(
      (value) => value !== null && value !== undefined && value !== ""
    ).length;

    const totalFields = requiredCount + optionalCount;
    const completedFields = requiredCompleted + optionalCompleted;
    const completionPercentage = Math.round(
      (completedFields / totalFields) * 100
    );

    const missingRequired = Object.keys(requiredFields).filter(
      (key) => !requiredFields[key] || requiredFields[key] === ""
    );

    const missingOptional = Object.keys(optionalFields).filter(
      (key) => !optionalFields[key] || optionalFields[key] === ""
    );

    return {
      userType: "company",
      isComplete: missingRequired.length === 0,
      completionPercentage,
      totalFields,
      completedFields,
      requiredFields: {
        total: requiredCount,
        completed: requiredCompleted,
        missing: missingRequired,
      },
      optionalFields: {
        total: optionalCount,
        completed: optionalCompleted,
        missing: missingOptional,
      },
      recommendations: this.getCompanyRecommendations(
        missingRequired,
        missingOptional,
        lang
      ),
    };
  }

  /**
   * Calculate profile completion for basic user
   * @param {Object} user - User data
   * @param {string} lang - Language preference (en/fr)
   * @returns {Object} Completion status
   */
  calculateBasicUserProfileCompletion(user, lang = "en") {
    const requiredFields = {
      name: user.name,
      email: user.email,
    };

    const optionalFields = {
      avatar: user.avatar,
      mobile_no: user.mobile_no,
      gender: user.gender,
      country_code: user.country_code,
    };

    const requiredCount = Object.keys(requiredFields).length;
    const requiredCompleted = Object.values(requiredFields).filter(
      (value) => value !== null && value !== undefined && value !== ""
    ).length;

    const optionalCount = Object.keys(optionalFields).length;
    const optionalCompleted = Object.values(optionalFields).filter(
      (value) => value !== null && value !== undefined && value !== ""
    ).length;

    const totalFields = requiredCount + optionalCount;
    const completedFields = requiredCompleted + optionalCompleted;
    const completionPercentage = Math.round(
      (completedFields / totalFields) * 100
    );

    const missingRequired = Object.keys(requiredFields).filter(
      (key) => !requiredFields[key] || requiredFields[key] === ""
    );

    const missingOptional = Object.keys(optionalFields).filter(
      (key) => !optionalFields[key] || optionalFields[key] === ""
    );

    return {
      userType: "basic",
      isComplete: missingRequired.length === 0,
      completionPercentage,
      totalFields,
      completedFields,
      requiredFields: {
        total: requiredCount,
        completed: requiredCompleted,
        missing: missingRequired,
      },
      optionalFields: {
        total: optionalCount,
        completed: optionalCompleted,
        missing: missingOptional,
      },
      recommendations: this.getBasicUserRecommendations(
        missingRequired,
        missingOptional,
        lang
      ),
    };
  }

  /**
   * Get recommendations for institution profile completion
   * @param {Array} missingRequired - Missing required fields
   * @param {Array} missingOptional - Missing optional fields
   * @param {string} lang - Language preference (en/fr)
   * @returns {Array} Recommendations
   */
  getInstitutionRecommendations(missingRequired, missingOptional, lang = "en") {
    const recommendations = [];

    const messages = {
      name: {
        en: "Please add your full name to complete your profile",
        fr: "Veuillez ajouter votre nom complet pour compléter votre profil",
      },
      email: {
        en: "Please add your email address",
        fr: "Veuillez ajouter votre adresse email",
      },
      legalName: {
        en: "Please add the institution's legal name",
        fr: "Veuillez ajouter la raison sociale de l'institution",
      },
      address: {
        en: "Complete the institution's address information",
        fr: "Complétez les informations d'adresse de l'institution",
      },
      phone: {
        en: "Please add the institution's phone number",
        fr: "Veuillez ajouter le numéro de téléphone de l'institution",
      },
      function: {
        en: "Please specify your function within the institution",
        fr: "Veuillez spécifier votre fonction au sein de l'institution",
      },
      avatar: {
        en: "Add a profile picture to personalize your account",
        fr: "Ajoutez une photo de profil pour personnaliser votre compte",
      },
      logoUrl: {
        en: "Add your institution's logo",
        fr: "Ajoutez le logo de votre institution",
      },
      description: {
        en: "Add a description of your institution",
        fr: "Ajoutez une description de votre institution",
      },
      websiteUrl: {
        en: "Add your institution's website",
        fr: "Ajoutez le site web de votre institution",
      },
      profil_id: {
        en: "Add your profile(s) within the institution",
        fr: "Ajoutez votre/vos profil(s) au sein de l'institution",
      },
      country_code: {
        en: "Add your country code",
        fr: "Ajoutez votre code pays",
      },
      mobile_no: {
        en: "Add your mobile phone number",
        fr: "Ajoutez votre numéro de téléphone mobile",
      },
      gender: {
        en: "Add your gender",
        fr: "Ajoutez votre genre",
      },
    };

    // Required field recommendations (high priority)
    ["name", "email", "legalName", "address", "phone", "function"].forEach(
      (field) => {
        if (missingRequired.includes(field)) {
          recommendations.push({
            priority: "high",
            field: field,
            label: messages[field][lang] || messages[field].en,
          });
        }
      }
    );

    // Optional field recommendations (medium/low priority)
    ["avatar", "mobile_no", "gender", "profil_id"].forEach((field) => {
      if (missingOptional.includes(field)) {
        recommendations.push({
          priority: "medium",
          field: field,
          label: messages[field][lang] || messages[field].en,
        });
      }
    });

    ["logoUrl", "description", "websiteUrl", "country_code"].forEach((field) => {
      if (missingOptional.includes(field)) {
        recommendations.push({
          priority: "low",
          field: field,
          label: messages[field][lang] || messages[field].en,
        });
      }
    });

    return recommendations;
  }

  /**
   * Get recommendations for company profile completion
   * @param {Array} missingRequired - Missing required fields
   * @param {Array} missingOptional - Missing optional fields
   * @param {string} lang - Language preference (en/fr)
   * @returns {Array} Recommendations
   */
  getCompanyRecommendations(missingRequired, missingOptional, lang = "en") {
    const recommendations = [];

    const messages = {
      name: {
        en: "Please add your full name to complete your profile",
        fr: "Veuillez ajouter votre nom complet pour compléter votre profil",
      },
      email: {
        en: "Please add your email address",
        fr: "Veuillez ajouter votre adresse email",
      },
      legalName: {
        en: "Please add the company's legal name",
        fr: "Veuillez ajouter la raison sociale de l'entreprise",
      },
      address: {
        en: "Complete the company's address information",
        fr: "Complétez les informations d'adresse de l'entreprise",
      },
      phone: {
        en: "Please add the company's phone number",
        fr: "Veuillez ajouter le numéro de téléphone de l'entreprise",
      },
      function: {
        en: "Please specify your function within the company",
        fr: "Veuillez spécifier votre fonction au sein de l'entreprise",
      },
      avatar: {
        en: "Add a profile picture to personalize your account",
        fr: "Ajoutez une photo de profil pour personnaliser votre compte",
      },
      mobile_no: {
        en: "Add your mobile phone number",
        fr: "Ajoutez votre numéro de téléphone mobile",
      },
      logoUrl: {
        en: "Add your company's logo",
        fr: "Ajoutez le logo de votre entreprise",
      },
      description: {
        en: "Add a description of your company",
        fr: "Ajoutez une description de votre entreprise",
      },
      websiteUrl: {
        en: "Add your company's website",
        fr: "Ajoutez le site web de votre entreprise",
      },
      registrationNumber: {
        en: "Add your company's registration number",
        fr: "Ajoutez le numéro d'enregistrement de votre entreprise",
      },
      profil_id: {
        en: "Add your profile(s) within the company",
        fr: "Ajoutez votre/vos profil(s) au sein de l'entreprise",
      },
      country_code: {
        en: "Add your country code",
        fr: "Ajoutez votre code pays",
      },
      gender: {
        en: "Add your gender",
        fr: "Ajoutez votre genre",
      },
    };

    // Required field recommendations (high priority)
    ["name", "email", "legalName", "address", "phone", "function"].forEach(
      (field) => {
        if (missingRequired.includes(field)) {
          recommendations.push({
            priority: "high",
            field: field,
            label: messages[field][lang] || messages[field].en,
          });
        }
      }
    );

    // Optional field recommendations (medium/low priority)
    ["avatar", "mobile_no", "gender", "profil_id"].forEach((field) => {
      if (missingOptional.includes(field)) {
        recommendations.push({
          priority: "medium",
          field: field,
          label: messages[field][lang] || messages[field].en,
        });
      }
    });

    ["logoUrl", "description", "websiteUrl", "registrationNumber", "country_code"].forEach(
      (field) => {
        if (missingOptional.includes(field)) {
          recommendations.push({
            priority: "low",
            field: field,
            label: messages[field][lang] || messages[field].en,
          });
        }
      }
    );

    return recommendations;
  }

  /**
   * Get recommendations for basic user profile completion
   * @param {Array} missingRequired - Missing required fields
   * @param {Array} missingOptional - Missing optional fields
   * @param {string} lang - Language preference (en/fr)
   * @returns {Array} Recommendations
   */
  getBasicUserRecommendations(missingRequired, missingOptional, lang = "en") {
    const recommendations = [];

    const messages = {
      name: {
        en: "Please add your full name to complete your profile",
        fr: "Veuillez ajouter votre nom complet pour compléter votre profil",
      },
      email: {
        en: "Please add your email address",
        fr: "Veuillez ajouter votre adresse email",
      },
      avatar: {
        en: "Add a profile picture to personalize your account",
        fr: "Ajoutez une photo de profil pour personnaliser votre compte",
      },
      mobile_no: {
        en: "Add your mobile phone number",
        fr: "Ajoutez votre numéro de téléphone mobile",
      },
      gender: {
        en: "Add your gender",
        fr: "Ajoutez votre genre",
      },
      country_code: {
        en: "Add your country code",
        fr: "Ajoutez votre code pays",
      },
    };

    // Required field recommendations (high priority)
    ["name", "email"].forEach((field) => {
      if (missingRequired.includes(field)) {
        recommendations.push({
          priority: "high",
          field: field,
          label: messages[field][lang] || messages[field].en,
        });
      }
    });

    // Optional field recommendations (medium/low priority)
    ["avatar", "mobile_no", "gender"].forEach((field) => {
      if (missingOptional.includes(field)) {
        recommendations.push({
          priority: "medium",
          field: field,
          label: messages[field][lang] || messages[field].en,
        });
      }
    });

    if (missingOptional.includes("country_code")) {
      recommendations.push({
        priority: "low",
        field: "country_code",
        label: messages.country_code[lang] || messages.country_code.en,
      });
    }

    return recommendations;
  }
}

module.exports = new UserService();
