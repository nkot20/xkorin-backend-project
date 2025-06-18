<<<<<<< HEAD
const userRepository = require("../repositories/UserRepository");
const KeycloakService = require("./keycloakService");
const UserNotFoundError = require("../exceptions/UserNotFoundError");
const ServerInternalError = require("../exceptions/ServerInternalError");
const ValidationError = require("../exceptions/ValidationError"); // Custom error for invalid data
const InvalidLocationError = require("../exceptions/usager/InvalidLocationError");
const UserRepository = require("../repositories/UserRepository");
const UsagerRepository = require("../repositories/UsagerRepository");
const EmployeeRepository = require("../repositories/EmployeeRepository");
const InstitutionRepository = require("../repositories/InstitutionRepository");
const UserNotEmployeeError = require("../exceptions/UserNotEmployeeError");
const AccessDeniedAdminRequiredError = require("../exceptions/AccessDeniedAdminRequiredError");
const InstitutionNotFoundForEmployeeError = require("../exceptions/InstitutionNotFoundForEmployeeError");
const logger = require("../logger");
=======
const userRepository = require('../repositories/UserRepository');
const KeycloakService = require('./keycloakService');
const UserNotFoundError = require('../exceptions/UserNotFoundError');
const ServerInternalError = require('../exceptions/ServerInternalError');
const ValidationError = require('../exceptions/ValidationError'); // Custom error for invalid data
const InvalidLocalizationError = require('../exceptions/usager/InvalidLocalizationError');
const UserRepository = require('../repositories/UserRepository');
const UsagerRepository = require('../repositories/UsagerRepository');
const logger = require('../logger');
>>>>>>> d7f6a14 (XKOR-291_Fix_update_user_and_user_me_with_localization)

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

  async updateUserAndUsager(keycloakId, updates, userId) {
    if (!keycloakId) {
      throw new Error("Keycloak ID is required.");
    }

    try {
      // Retrieve user and usager in parallel
      const [user, usager] = await Promise.all([
        UsagerRepository.getUserByKeycloakId(keycloakId),
        UsagerRepository.getUsagerByUserId(userId), // Assuming updates.userId holds the user reference
      ]);

      if (!user) {
        throw new UserNotFoundError();
      }
<<<<<<< HEAD

      // Validate location data if provided
      if (updates.location) {
        this.validateLocation(updates.location);
=======
  
      // Validate localization data if provided
      if (updates.localization) {
        this.validateLocalization(updates.localization);
>>>>>>> d7f6a14 (XKOR-291_Fix_update_user_and_user_me_with_localization)
      }

      // Filter updates for user and usager
      const allowedFields = {
<<<<<<< HEAD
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
=======
        user: ['email', 'name', 'status', 'avatar', 'role', 'isValided', 'alreadyLogin'],
        usager: ['matrimonial_status', 'level_of_education', 'mobile_no', 'birthdate', 'gender', 'localization', 'function']
>>>>>>> d7f6a14 (XKOR-291_Fix_update_user_and_user_me_with_localization)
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
<<<<<<< HEAD
=======

  // Helper method to validate localization data
  validateLocalization(localization) {
    try {
      // If localization is provided, validate its structure
      if (localization && typeof localization === 'object') {
        // If coordinates are provided, validate them
        if (localization.coordinates && localization.coordinates.coordinates) {
          const coords = localization.coordinates.coordinates;
          
          if (!Array.isArray(coords) || coords.length !== 2) {
            throw new InvalidLocalizationError('Les coordonnées doivent être un tableau de 2 éléments [longitude, latitude]');
          }
          
          const [longitude, latitude] = coords;
          
          if (typeof longitude !== 'number' || typeof latitude !== 'number') {
            throw new InvalidLocalizationError('La longitude et la latitude doivent être des nombres');
          }
          
          if (longitude < -180 || longitude > 180) {
            throw new InvalidLocalizationError('La longitude doit être comprise entre -180 et 180');
          }
          
          if (latitude < -90 || latitude > 90) {
            throw new InvalidLocalizationError('La latitude doit être comprise entre -90 et 90');
          }
        }
        
        // Validate name if provided
        if (localization.name && typeof localization.name !== 'string') {
          throw new InvalidLocalizationError('Le nom de la localisation doit être une chaîne de caractères');
        }
      }
    } catch (error) {
      if (error instanceof InvalidLocalizationError) {
        throw error;
      }
      throw new InvalidLocalizationError('Format de localisation invalide');
    }
  }
  
  
>>>>>>> d7f6a14 (XKOR-291_Fix_update_user_and_user_me_with_localization)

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
   * @param {string} userId - ID of the user making the request
   * @param {Object} updates - Institution data to update
   * @returns {Object} Updated institution data
   */
  async updateInstitutionProfile(userId, updates) {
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
   * @param {string} userId - ID of the user
   * @returns {Object} Institution and employee data
   */
  async getInstitutionProfile(userId) {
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
   * @param {string} keycloakId - Keycloak ID of the user
   * @param {string} userId - User ID
   * @param {Object} updates - Data to update
   * @returns {Object} Updated user and employee data
   */
  async updateEmployeeProfile(keycloakId, userId, updates) {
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
      const user = await UserRepository.getUserById(userId);
      if (!user) {
        throw new UserNotFoundError();
      }

      // Check if user is an employee
      const employee = await EmployeeRepository.getEmployeeByUserId(userId);

      // Check if user is a usager
      const usager = await UsagerRepository.getUsagerByUserId(userId);

      if (employee) {
        return this.calculateEmployeeProfileCompletion(user, employee, lang);
      } else if (usager) {
        return this.calculateUsagerProfileCompletion(user, usager, lang);
      } else {
        return this.calculateBasicUserProfileCompletion(user, lang);
      }
    } catch (error) {
      logger.error("Error getting profile completion status:", error);
      throw error;
    }
  }

  /**
   * Calculate profile completion for employee
   * @param {Object} user - User data
   * @param {Object} employee - Employee data
   * @param {string} lang - Language preference (en/fr)
   * @returns {Object} Completion status
   */
  calculateEmployeeProfileCompletion(user, employee, lang = "en") {
    const requiredFields = {
      // User required fields
      name: user.name,
      email: user.email,
      // Employee required fields
      function: employee.function,
    };

    const optionalFields = {
      // User optional fields
      avatar: user.avatar,
      // Employee optional fields
      address:
        employee.address?.rue ||
        employee.address?.city ||
        employee.address?.country,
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
      userType: "employee",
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
      recommendations: this.getEmployeeRecommendations(
        missingRequired,
        missingOptional,
        lang
      ),
    };
  }

  /**
   * Calculate profile completion for usager
   * @param {Object} user - User data
   * @param {Object} usager - Usager data
   * @param {string} lang - Language preference (en/fr)
   * @returns {Object} Completion status
   */
  calculateUsagerProfileCompletion(user, usager, lang = "en") {
    const requiredFields = {
      // User required fields
      name: user.name,
      email: user.email,
      // Usager required fields
      mobile_no: usager.mobile_no,
      gender: usager.gender,
    };

    const optionalFields = {
      // User optional fields
      avatar: user.avatar,
      // Usager optional fields
      matrimonial_status: usager.matrimonial_status,
      level_of_education: usager.level_of_education,
      birthdate: usager.birthdate,
      location: usager.location?.name,
      function: usager.function,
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
      userType: "usager",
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
      recommendations: this.getUsagerRecommendations(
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
   * Get recommendations for employee profile completion
   * @param {Array} missingRequired - Missing required fields
   * @param {Array} missingOptional - Missing optional fields
   * @param {string} lang - Language preference (en/fr)
   * @returns {Array} Recommendations
   */
  getEmployeeRecommendations(missingRequired, missingOptional, lang = "en") {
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
      function: {
        en: "Please specify your job function",
        fr: "Veuillez spécifier votre fonction",
      },
      avatar: {
        en: "Add a profile picture to personalize your account",
        fr: "Ajoutez une photo de profil pour personnaliser votre compte",
      },
      address: {
        en: "Complete your address information",
        fr: "Complétez vos informations d'adresse",
      },
    };

    if (missingRequired.includes("name")) {
      recommendations.push({
        priority: "high",
        field: "name",
        label: messages.name[lang] || messages.name.en,
      });
    }

    if (missingRequired.includes("email")) {
      recommendations.push({
        priority: "high",
        field: "email",
        label: messages.email[lang] || messages.email.en,
      });
    }

    if (missingRequired.includes("function")) {
      recommendations.push({
        priority: "high",
        field: "function",
        label: messages.function[lang] || messages.function.en,
      });
    }

    if (missingOptional.includes("avatar")) {
      recommendations.push({
        priority: "medium",
        field: "avatar",
        label: messages.avatar[lang] || messages.avatar.en,
      });
    }

    if (missingOptional.includes("address")) {
      recommendations.push({
        priority: "low",
        field: "address",
        label: messages.address[lang] || messages.address.en,
      });
    }

    return recommendations;
  }

  /**
   * Get recommendations for usager profile completion
   * @param {Array} missingRequired - Missing required fields
   * @param {Array} missingOptional - Missing optional fields
   * @param {string} lang - Language preference (en/fr)
   * @returns {Array} Recommendations
   */
  getUsagerRecommendations(missingRequired, missingOptional, lang = "en") {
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
      mobile_no: {
        en: "Please add your mobile phone number",
        fr: "Veuillez ajouter votre numéro de téléphone mobile",
      },
      gender: {
        en: "Please specify your gender",
        fr: "Veuillez spécifier votre genre",
      },
      avatar: {
        en: "Add a profile picture to personalize your account",
        fr: "Ajoutez une photo de profil pour personnaliser votre compte",
      },
      birthdate: {
        en: "Add your birth date for better personalization",
        fr: "Ajoutez votre date de naissance pour une meilleure personnalisation",
      },
      location: {
        en: "Add your location to find relevant opportunities",
        fr: "Ajoutez votre localisation pour trouver des opportunités pertinentes",
      },
    };

    if (missingRequired.includes("name")) {
      recommendations.push({
        priority: "high",
        field: "name",
        label: messages.name[lang] || messages.name.en,
      });
    }

    if (missingRequired.includes("email")) {
      recommendations.push({
        priority: "high",
        field: "email",
        label: messages.email[lang] || messages.email.en,
      });
    }

    if (missingRequired.includes("mobile_no")) {
      recommendations.push({
        priority: "high",
        field: "mobile_no",
        label: messages.mobile_no[lang] || messages.mobile_no.en,
      });
    }

    if (missingRequired.includes("gender")) {
      recommendations.push({
        priority: "high",
        field: "gender",
        label: messages.gender[lang] || messages.gender.en,
      });
    }

    if (missingOptional.includes("avatar")) {
      recommendations.push({
        priority: "medium",
        field: "avatar",
        label: messages.avatar[lang] || messages.avatar.en,
      });
    }

    if (missingOptional.includes("birthdate")) {
      recommendations.push({
        priority: "medium",
        field: "birthdate",
        label: messages.birthdate[lang] || messages.birthdate.en,
      });
    }

    if (missingOptional.includes("location")) {
      recommendations.push({
        priority: "medium",
        field: "location",
        label: messages.location[lang] || messages.location.en,
      });
    }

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
    };

    if (missingRequired.includes("name")) {
      recommendations.push({
        priority: "high",
        field: "name",
        label: messages.name[lang] || messages.name.en,
      });
    }

    if (missingRequired.includes("email")) {
      recommendations.push({
        priority: "high",
        field: "email",
        label: messages.email[lang] || messages.email.en,
      });
    }

    if (missingOptional.includes("avatar")) {
      recommendations.push({
        priority: "medium",
        field: "avatar",
        label: messages.avatar[lang] || messages.avatar.en,
      });
    }

    return recommendations;
  }
}

module.exports = new UserService();
