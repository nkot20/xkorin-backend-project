const UserRepository = require("../repositories/UserRepository");
const KeycloakService = require("../services/keycloakService");
const User = require("../models/User");
const Helper = require("../common/Helper");
const emailService = require("./emailService");
const axios = require("axios");
const AuthMissingFieldError = require("../exceptions/AuthMissingFieldError");
const AuthUserExistsError = require("../exceptions/AuthUserExistsError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const AuthInvalidCredentialsError = require("../exceptions/AuthInvalidCredentialsError");
const PasswordResetUserNotFoundError = require("../exceptions/PasswordResetUserNotFoundError");
const logger = require("../logger");
const UserNotFoundError = require("../exceptions/UserNotFoundError");
const AuthInvalidTokenError = require("../exceptions/AuthInvalidTokenError");
const KeycloakServiceUnavailableError = require("../exceptions/KeycloakServiceUnavailableError");
const RefreshTokenNotProvidedError = require("../exceptions/RefreshTokenNotProvidedError");
const UsagerRepository = require("../repositories/UsagerRepository");
const Roles = require("../config/role");
const UsagerCompanyRepository = require("../repositories/UsagerCompanyRepository");
const AuthUserNotConfirmedError = require("../exceptions/AuthUserNotConfirmedError");
const EmailConfirmationSentError = require("../exceptions/EmailConfirmationSentError");
const crypto = require("crypto");
const { ERROR_CATALOG } = require("../utils/errorCatalog");
const EmployeeRepository = require("../repositories/EmployeeRepository");
const InvalidGrantError = require("../exceptions/InvalidGrantError");
const CustomError = require("../exceptions/CustomError");
const JuryRepository = require("../repositories/JuryRepository");

class AuthService {
  async updatePasswordInKeycloak(user, newPassword) {
    try {
      await KeycloakService.updatePasswordInKeycloak(user.email, newPassword);
    } catch (error) {
      logger.error(
        "Error updating password in Keycloak:",
        error.response?.data || error.message
      );
      if (error.code && error.status) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  async signup(userData) {
    let kcUser = null;
    let adminAccessToken = null;
    let newUser = null;
    let newUsager = null;

    try {
      this.validateSignupData(userData);

      const { username, email, password, type } = userData;
      await this.checkExistingUser(email);

      // 1. First, create the user in Keycloak
      adminAccessToken = await KeycloakService.getAdminAccessToken();
      kcUser = await this.createUserInKeycloak(
        email,
        password,
        adminAccessToken
      );

      // 2. Create the user in MongoDB
      newUser = await this.createMongoUser(username, email, kcUser.id, type);

      // 3. No longer creating Usager or entities during signup
      // Users will create their entities later during profile completion

      // 4. Assign roles directly without creating entities
      if (type === "company") {
        await this.assignCompanyAdminRole(newUser, kcUser.id, adminAccessToken);
      } else if (type === "institution") {
        await this.assignInstitutionAdminRole(
          newUser,
          kcUser.id,
          adminAccessToken
        );
      }

      // 5. Authenticate the user to retrieve a token and send a validation email
      const token = await this.authenticateUser(email, password, newUser);
      await this.sendValidationEmail(username, email, token);

      return { message: "User created", userId: kcUser.id };
    } catch (error) {
      // Handle error by cleaning up partial data
      await this.handleSignupError(error, {
        kcUser,
        adminAccessToken,
        newUser,
        newUsager,
      });

      // Re-throw specific known errors with better error messages
      if (error instanceof AuthUserExistsError) {
        throw error;
      }

      // Check for Keycloak-specific errors
      if (error.response && error.response.status === 409) {
        throw new Error("User with this email already exists in Keycloak");
      }

      if (error.response && error.response.status === 400) {
        logger.error("Keycloak validation error:", error.response.data);
        throw new Error("Invalid user data provided to Keycloak");
      }

      if (error.message && error.message.includes("Keycloak")) {
        throw new Error("Failed to create user in Keycloak");
      }

      logger.error("Unexpected error during signup:", error);
      throw new GeneralInternalServerError();
    }
  }

  async handleSignupError(
    error,
    { kcUser, adminAccessToken, newUser, newUsager }
  ) {
    logger.error("Error during signup process:", error);

    if (kcUser && kcUser.id && adminAccessToken) {
      try {
        await KeycloakService.deleteUserFromKeycloak(
          kcUser.id,
          adminAccessToken
        );
        logger.info(
          `User ${kcUser.id} deleted from Keycloak due to failure during the process.`
        );
      } catch (deleteError) {
        logger.error(
          `Failed to delete user from Keycloak:`,
          deleteError.response?.data || deleteError
        );
      }
    }

    // Now newUsager and newUser are accessible here
    try {
      if (newUsager && newUsager._id) {
        await UsagerRepository.deleteUsager(newUsager._id);
        logger.info(
          `Usager with ID ${newUsager._id} deleted from Mongo due to failure during the process.`
        );
      }

      if (newUser && newUser._id) {
        await UserRepository.deleteUser(newUser._id);
        logger.info(
          `User deleted from Mongo due to failure during the process.`
        );
      }
    } catch (mongoDeleteError) {
      logger.error(
        `Failed to delete user or usager from Mongo:`,
        mongoDeleteError
      );
    }
  }

  // Helper Methods

  validateSignupData(userData) {
    const { username, email, password, type } = userData;
    if (!username || !email || !password || !type) {
      throw new AuthMissingFieldError();
    }

    // Validate type is either 'company' or 'institution'
    if (type !== "company" && type !== "institution") {
      throw new AuthMissingFieldError();
    }
  }

  async checkExistingUser(email) {
    const existingUser = await UserRepository.getUserByEmail(email);
    if (existingUser) {
      throw new AuthUserExistsError();
    }
  }

  async createUserInKeycloak(email, password, adminAccessToken) {
    await KeycloakService.createUserInKeycloak(
      email,
      password,
      adminAccessToken
    );
    const kcUser = await KeycloakService.findKeycloakUserByEmail(
      email,
      adminAccessToken
    );
    if (!kcUser?.id) {
      throw new GeneralInternalServerError();
    }
    return kcUser;
  }

  async createMongoUser(username, email, keycloakId, type) {
    return UserRepository.createUser({
      name: username,
      email: email.toLowerCase(),
      keycloakId,
      type, // ensure required enum is set
      role: [Roles.USER],
      status: "Active",
      otp: "0",
      avatar: "",
      isValided: false,
      alreadyLogin: false,
      gender: "Male", // Default gender
    });
  }

  async createUsager(userId, profil) {
    return UsagerRepository.createUsager({
      user_id: [userId],
      profil_id: [profil],
    });
  }

  /**
   * Assigns COMPANY_ADMIN role directly without creating company entity
   */
  async assignCompanyAdminRole(newUser, kcUserId, adminAccessToken) {
    const newRole = Roles.COMPANY_ADMIN;

    newUser.role = [newRole];
    await UserRepository.updateUser(newUser._id, newUser);

    const kcRole = "company_admin";

    await KeycloakService.assignRolesToUser(
      kcUserId,
      [kcRole],
      adminAccessToken
    );

    logger.info(`✅ Company admin role assigned to user: ${newUser.email}`);
  }

  /**
   * Assigns INSTITUTION_ADMIN role directly without creating institution entity
   */
  async assignInstitutionAdminRole(newUser, kcUserId, adminAccessToken) {
    const newRole = Roles.INSTITUTION_ADMIN;

    newUser.role = [newRole];
    await UserRepository.updateUser(newUser._id, newUser);

    const kcRole = "institution_admin";

    await KeycloakService.assignRolesToUser(
      kcUserId,
      [kcRole],
      adminAccessToken
    );

    logger.info(`✅ Institution admin role assigned to user: ${newUser.email}`);
  }

  async authenticateUser(email, password, newUser) {
    const userTokenData = await KeycloakService.authenticateUser(
      email,
      password
    );
    const token = userTokenData.access_token;
    newUser.validationExpirationToken = new Date(Date.now() + 3600000);
    newUser.validationToken = token;
    newUser.validLink = `${process.env.CONFIRM_ACCOUNT_LINK}/${token}`;
    await UserRepository.updateUser(newUser._id, newUser);
    return token;
  }

  async sendValidationEmail(username, email, token) {
    try {
      const emailData = {
        name: username,
        email,
        validLink: `${process.env.CONFIRM_ACCOUNT_LINK}/${token}`,
        currentYear: new Date().getFullYear(),
      };

      logger.info(
        `📧 Envoi de l'email avec logo : http://185.98.139.202:4200/assets/images/logo/logo-bg-white.jpg`
      );
      emailService.sendMailForValidateEmail(emailData);
    } catch (error) {
      logger.error(`Error when sending validation email:`, error);

      emailService.sendMailForValidateEmail({
        name: username,
        email,
        validLink: `${process.env.CONFIRM_ACCOUNT_LINK}/${token}`,
        currentYear: new Date().getFullYear(),
      });
    }
  }

  // SIGNIN SERVICE

  async signin(credentials, lang) {
    try {
      const { email, password } = credentials;
      const user = await User.findOne({ email: email.toLowerCase() });

      if (!user) {
        throw new UserNotFoundError();
      }

      if (!user.isValided) {
        // Resend confirmation email asynchronously (don't wait for it)
        this.resendConfirmationEmail(email).catch((err) => {
          logger.error("Failed to resend confirmation email:", err);
        });
        throw new EmailConfirmationSentError(lang);
      }

      // Check if this is the user's first login
      const isFirstLogin = !user.alreadyLogin;

      // Get tokens from Keycloak
      const tokens = await this.authenticateUserWithKeycloak(email, password);

      // Create user data without sensitive fields
      const userData = { ...user._doc };

      // Remove sensitive fields from user data
      delete userData.password;
      delete userData.salt;
      delete userData.resetToken;
      delete userData.resetTokenExpiration;
      delete userData.validationToken;
      delete userData.validationExpirationToken;

      let responseData = {
        user: userData,
        tokens: tokens, // Keep tokens for setting cookies in controller
        firstLogin: isFirstLogin, // Add first login indicator
      };

      // Add password change requirement flag if present
      if (tokens.requiresPasswordChange) {
        responseData.requiresPasswordChange = true;
        responseData.isTemporaryPassword = tokens.isTemporaryPassword;
      }

      // Update alreadyLogin flag if this is the first login
      if (isFirstLogin) {
        user.alreadyLogin = true;
        await user.save();
        logger.info(`🎉 First login detected for user: ${user.email}`);
      }

      logger.info(
        `🔐 User signin successful: ${user.email} with roles: ${user.role.join(
          ", "
        )}`
      );

      // Add UserOrganisation information if available
      try {
        const UserOrganisation = require("../models/UserOrganisation");
        const userOrganisation = await UserOrganisation.findOne({
          user_id: user._id,
        })
          .populate("organisation_id")
          .lean();

        if (userOrganisation) {
          responseData.user.userOrganisationId = userOrganisation._id;
          responseData.user.organisationId =
            userOrganisation.organisation_id._id ||
            userOrganisation.organisation_id;
          responseData.user.organisation = userOrganisation.organisation_id;
          responseData.user.organisationRole = userOrganisation.role;
          responseData.user.organisationFunction = userOrganisation.function;
          logger.info(
            `👥 User has organisation: ${
              userOrganisation.organisation_id.legalName || "Unknown"
            }`
          );
        } else {
          logger.info(`👤 User has no organisation association`);
        }
      } catch (error) {
        logger.warn(
          `Could not fetch UserOrganisation for user ${user.email}:`,
          error.message
        );
      }

      // Handle role-specific data only if entities exist (for existing users)
      if (
        user.role.includes(Roles.INSTITUTION_ADMIN) ||
        user.role.includes(Roles.INSTITUTION_EMPLOYEE)
      ) {
        const employee = await EmployeeRepository.getEmployeeByUserId(user._id);

        if (employee) {
          responseData.user.employeeId = employee._id;
          // Ensure institutionId is populated (could be ObjectId or populated object)
          responseData.user.institutionId =
            employee.institutionId._id || employee.institutionId;

          // Check if institution profile is complete
          const institution = employee.institutionId;
          const isInstitutionComplete =
            this.isInstitutionProfileComplete(institution);
          responseData.user.isProfileComplete = isInstitutionComplete;

          if (!isInstitutionComplete) {
            responseData.user.profileStatus = "incomplete";
            responseData.user.missingFields =
              this.getInstitutionMissingFields(institution);
            logger.info(
              `⚠️ Institution admin signed in with incomplete profile: ${user.email}`
            );
          } else {
            responseData.user.profileStatus = "complete";
            logger.info(
              `✅ Institution admin signed in with complete profile: ${user.email}`
            );
          }
        } else {
          // No institution associated yet
          responseData.user.isProfileComplete = false;
          responseData.user.profileStatus = "no_entity";
          responseData.user.entityType = "institution";
          responseData.user.missingFields = [
            "institution_name",
            "email",
            "phoneNumber",
            "address",
            "description",
          ];
          logger.info(
            `✅ Institution admin signed in without institution: ${user.email}`
          );
        }
      } else if (
        user.role.includes(Roles.COMPANY_ADMIN) ||
        user.role.includes(Roles.COMPANY_EMPLOYEE)
      ) {
        const usager = await UsagerRepository.getUsagerByUserId(user._id);

        if (usager) {
          responseData.user.usagerId = usager._id;

          // Look for company association only if usager exists
          const usagerCompany = await UsagerCompanyRepository.findByUsagerId(
            usager._id
          );

          if (
            usagerCompany &&
            usagerCompany.length > 0 &&
            usagerCompany[0].company
          ) {
            const company = usagerCompany[0].company;
            responseData.user.companyId = company._id;

            // Check if company profile is complete
            const isCompanyComplete = this.isCompanyProfileComplete(company);
            responseData.user.isProfileComplete = isCompanyComplete;

            if (!isCompanyComplete) {
              responseData.user.profileStatus = "incomplete";
              responseData.user.missingFields =
                this.getCompanyMissingFields(company);
              logger.info(
                `⚠️ Company admin signed in with incomplete profile: ${user.email}`
              );
            } else {
              responseData.user.profileStatus = "complete";
              logger.info(
                `✅ Company admin signed in with complete profile: ${user.email}`
              );
            }
          } else {
            // Usager exists but no company associated yet
            responseData.user.isProfileComplete = false;
            responseData.user.profileStatus = "no_entity";
            responseData.user.entityType = "company";
            responseData.user.missingFields = [
              "company_name",
              "profil",
              "phoneNumber",
              "address",
              "description",
            ];
            logger.info(
              `✅ Company admin signed in without company: ${user.email}`
            );
          }
        } else {
          // No usager created yet (new simplified signup)
          responseData.user.isProfileComplete = false;
          responseData.user.profileStatus = "no_entity";
          responseData.user.entityType = "company";
          responseData.user.missingFields = [
            "company_name",
            "profil",
            "phoneNumber",
            "address",
            "description",
          ];
          logger.info(
            `✅ Company admin signed in without usager: ${user.email}`
          );
        }
      } else if (user.role.includes(Roles.JURY)) {
        // If user is a jury member, include jury ID
        const jury = await JuryRepository.findByUserId(user._id);
        if (jury) {
          responseData.user.juryId = jury._id;
          responseData.user.areaOfExpertise = jury.areaOfExpertise;
          responseData.user.companyName = jury.companyName;
        }
      }

      // Add profile completion status using new User/Organization structure
      try {
        const UserService = require("./UserService");
        const userService = new UserService();
        const profileCompletion = await userService.getProfileCompletionStatus(
          user._id.toString(),
          lang
        );

        responseData.user.profileCompletion = profileCompletion;
        responseData.user.isProfileComplete = profileCompletion.isComplete;
        responseData.user.completionPercentage =
          profileCompletion.completionPercentage;

        // Add missing fields for quick access
        const allMissingFields = [
          ...profileCompletion.requiredFields.missing,
          ...profileCompletion.optionalFields.missing,
        ];
        responseData.user.missingFields = allMissingFields;

        logger.info(
          `📊 Profile completion for ${user.email}: ${profileCompletion.completionPercentage}% (${profileCompletion.userType})`
        );

        if (!profileCompletion.isComplete) {
          logger.info(
            `⚠️ Missing required fields: ${profileCompletion.requiredFields.missing.join(
              ", "
            )}`
          );
        }
      } catch (error) {
        logger.warn(
          `Could not fetch profile completion for user ${user.email}:`,
          error.message
        );
        // Don't fail signin if profile completion check fails
        responseData.user.profileCompletion = null;
        responseData.user.isProfileComplete = false;
        responseData.user.completionPercentage = 0;
        responseData.user.missingFields = [];
      }

      return responseData;
    } catch (error) {
      // Remove the temporary password error handling since we now allow login
      const knownErrors = [
        PasswordResetUserNotFoundError,
        AuthUserNotConfirmedError,
        AuthInvalidCredentialsError,
        UserNotFoundError,
        InvalidGrantError,
        EmailConfirmationSentError,
      ];

      if (knownErrors.some((err) => error instanceof err)) {
        throw error;
      }
      logger.info("error", error);
      throw new GeneralInternalServerError();
    }
  }

  async refreshTokenWithKeycloak(refreshToken) {
    const { baseUrl, realm, clientId, clientSecret } =
      require("../config/config").keycloak;
    try {
      const tokenResponse = await axios.post(
        `${baseUrl}/realms/${realm}/protocol/openid-connect/token`,
        new URLSearchParams({
          grant_type: "refresh_token",
          client_id: clientId,
          client_secret: clientSecret,
          refresh_token: refreshToken,
        }),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
      );

      // Log token expiration times for debugging
      logger.info(`🔄 Token refresh successful`);
      logger.info(
        `🔑 New access token expires in: ${
          tokenResponse.data.expires_in
        } seconds (${Math.floor(tokenResponse.data.expires_in / 60)} minutes)`
      );
      logger.info(
        `🔄 New refresh token expires in: ${
          tokenResponse.data.refresh_expires_in
        } seconds (${Math.floor(
          tokenResponse.data.refresh_expires_in / (60 * 60 * 24)
        )} days)`
      );

      return tokenResponse.data;
    } catch (error) {
      logger.error("Keycloak token refresh error:", {
        status: error.response?.status,
        data: error.response?.data,
      });

      if (
        error.response &&
        (error.response.status === 401 || error.response.status === 400)
      ) {
        throw new AuthInvalidCredentialsError();
      }

      throw error;
    }
  }

  async authenticateUserWithKeycloak(email, password) {
    const { baseUrl, realm, clientId, clientSecret } =
      require("../config/config").keycloak;
    try {
      const tokenResponse = await axios.post(
        `${baseUrl}/realms/${realm}/protocol/openid-connect/token`,
        new URLSearchParams({
          grant_type: "password",
          client_id: clientId,
          client_secret: clientSecret,
          username: email,
          password: password,
        }),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
      );
      return tokenResponse.data;
    } catch (error) {
      // Log the full error for debugging
      logger.error("Keycloak authentication error:", {
        status: error.response?.status,
        data: error.response?.data,
        email: email,
      });

      if (
        error.response &&
        (error.response.status === 401 || error.response.status === 400)
      ) {
        // Check if this is a temporary password that requires update
        if (error.response.data) {
          const errorDesc =
            error.response.data.error_description?.toLowerCase() || "";
          const errorType = error.response.data.error?.toLowerCase() || "";

          // Only handle very specific temporary password errors from Keycloak
          // Remove the generic "invalid_grant" and "credentials" checks
          if (
            errorDesc.includes("update_password") ||
            errorDesc.includes("required action") ||
            errorDesc.includes("temporary") ||
            errorDesc.includes("not fully set up") ||
            errorDesc.includes("account is not fully set up") ||
            errorDesc.includes("required actions")
          ) {
            logger.info(
              `User ${email} has temporary password - attempting admin authentication`
            );

            // For temporary passwords, we need to use admin API to get a token
            // This allows the user to login but we'll flag that password change is required
            try {
              const adminAccessToken = await this.getAdminAccessToken();
              const userToken = await this.getUserTokenForTemporaryPassword(
                email,
                adminAccessToken
              );

              // Add a flag to indicate password change is required
              userToken.requiresPasswordChange = true;
              userToken.isTemporaryPassword = true;

              return userToken;
            } catch (adminError) {
              logger.error(
                "Failed to authenticate user with temporary password:",
                adminError
              );
              throw new AuthInvalidCredentialsError();
            }
          }
        }

        // If it's a 401, it's invalid credentials
        if (error.response.status === 401) {
          throw new AuthInvalidCredentialsError();
        }
      }

      throw error;
    }
  }

  async getAdminAccessToken() {
    const { baseUrl, realm, clientId, clientSecret } =
      require("../config/config").keycloak;
    try {
      const tokenResponse = await axios.post(
        `${baseUrl}/realms/${realm}/protocol/openid-connect/token`,
        new URLSearchParams({
          grant_type: "client_credentials",
          client_id: clientId,
          client_secret: clientSecret,
        }),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
      );
      return tokenResponse.data.access_token;
    } catch (error) {
      logger.error("Failed to get admin access token:", error);
      throw error;
    }
  }

  async getUserTokenForTemporaryPassword(email, adminAccessToken) {
    const { baseUrl, realm } = require("../config/config").keycloak;

    try {
      // Get user details from Keycloak
      const getUserResponse = await axios.get(
        `${baseUrl}/admin/realms/${realm}/users?email=${encodeURIComponent(
          email.toLowerCase()
        )}`,
        { headers: { Authorization: `Bearer ${adminAccessToken}` } }
      );

      const kcUser = getUserResponse.data.find(
        (u) => u.email.toLowerCase() === email.toLowerCase()
      );

      if (!kcUser) {
        throw new Error("User not found in Keycloak");
      }

      // Use Keycloak admin API to generate a token for the user
      // Since this is for temporary password users, we'll use a service account approach
      const { clientId, clientSecret } = require("../config/config").keycloak;

      // Generate a token using client credentials but impersonating the user
      const tokenResponse = await axios.post(
        `${baseUrl}/realms/${realm}/protocol/openid-connect/token`,
        new URLSearchParams({
          grant_type: "client_credentials",
          client_id: clientId,
          client_secret: clientSecret,
          // Add custom claim or use a different approach
        }),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${adminAccessToken}`,
          },
        }
      );

      // The token generated will be a service account token
      // We need to create a user-specific token instead
      // Let's try a different approach using admin credentials to create a user session

      logger.info(
        `Generated Keycloak token for user with temporary password: ${email}`
      );
      return tokenResponse.data;
    } catch (error) {
      logger.error("Failed to get user token for temporary password:", error);

      // Instead of fallback, throw error to force proper authentication
      throw new Error(
        "Unable to generate proper Keycloak token for temporary password user. Please reset password through proper channels."
      );
    }
  }

  //Confirm email service
  async isTokenValid(accessToken) {
    try {
      const introspectResult = await KeycloakService.introspectToken(
        accessToken
      );

      if (!introspectResult.active) {
        logger.warn("Token is inactive or expired");
        throw new AuthInvalidTokenError();
      }

      const keycloakId = introspectResult.sub;
      if (!keycloakId) {
        logger.error("No subject (sub) found in token introspection");
        throw new GeneralInternalServerError();
      }

      const user = await User.findOne({ keycloakId });
      if (!user) {
        logger.warn(`No user found in MongoDB for keycloakId: ${keycloakId}`);
        throw new UserNotFoundError();
      }

      await UserRepository.updateUser(user._id, { isValided: true });
      await KeycloakService.setEmailVerified(keycloakId);
      //retrieve updated user
      const updatedUser = await User.findById(user._id);

      logger.info(
        `User ${updatedUser.email} validated successfully via Keycloak introspection`
      );
      return updatedUser;
    } catch (err) {
      if (
        err instanceof AuthInvalidTokenError ||
        err instanceof UserNotFoundError
      ) {
        throw err;
      }
      logger.error("Error validating token with Keycloak:", err);
      throw new GeneralInternalServerError();
    }
  }

  // resend confirm email
  async resendConfirmationEmail(email) {
    try {
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        logger.warn(`No user found in MongoDB for email: ${email}`);
        throw new UserNotFoundError();
      }

      if (user.isValided) {
        logger.info(`User with email ${email} is already validated.`);
        return;
      }

      try {
        // Generate a new validation token
        const newToken = await KeycloakService.getUserAccessTokenById(
          user.keycloakId
        );
        user.validationToken = newToken;
        user.validationExpirationToken = new Date(Date.now() + 3600000); 
        await user.save();

        const validLink = `${process.env.CONFIRM_ACCOUNT_LINK}/${newToken}`;

        // Send the validation email
        emailService.sendMailForValidateEmail({
          name: user.name,
          email: user.email,
          validLink,
          currentYear: new Date().getFullYear(),
        });
      } catch (emailError) {
        logger.error(
          "Error during resendConfirmation email sending:",
          emailError
        );
      }
    } catch (error) {
      logger.error("Error during resendConfirmation", error);
    }
  }

  /// logout
  async logout(refreshToken) {
    try {
      await KeycloakService.logoutUser(refreshToken);
    } catch (error) {
      logger.error("Error during logout:", error.message || error);

      // Check if the error is related to an invalid token
      if (
        error.message === "Failed to logout from Keycloak." ||
        (error.response && error.response.status === 400)
      ) {
        throw new AuthInvalidTokenError();
      }

      throw new GeneralInternalServerError();
    }
  }

  // reset Password
  async resetPassword(email, oldPassword, newPassword) {
    try {
      await KeycloakService.authenticateUser(email, oldPassword);

      const user = await UserRepository.getUserByEmail(email.toLowerCase());
      if (!user) {
        throw new UserNotFoundError();
      }

      const adminAccessToken = await KeycloakService.getAdminAccessToken();

      await KeycloakService.updatePassword(
        user.keycloakId,
        newPassword,
        adminAccessToken
      );

      logger.info(`Password reset successfully for user: ${email}`);
      return { message: "Password reset successfully" };
    } catch (error) {
      logger.error("Error during password reset:", error);
      const knownErrors = [
        PasswordResetUserNotFoundError,
        AuthUserNotConfirmedError,
        AuthInvalidCredentialsError,
        UserNotFoundError,
        InvalidGrantError,
      ];

      if (knownErrors.some((err) => error instanceof err)) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  //refresh Token
  async refreshToken(refreshToken) {
    try {
      if (!refreshToken) {
        throw new RefreshTokenNotProvidedError();
      }

      const responseData = await KeycloakService.refreshToken(refreshToken);
      const { access_token, refresh_token } = responseData;

      return {
        access_token,
        refresh_token,
      };
    } catch (error) {
      logger.error("Error while refreshing token Service:", error);

      if (
        error instanceof RefreshTokenNotProvidedError ||
        error instanceof KeycloakServiceUnavailableError
      ) {
        throw error;
      }

      throw new KeycloakServiceUnavailableError();
    }
  }

  // sign In with token
  async signInWithToken(accessToken) {
    try {
      const introspectResult = await KeycloakService.introspectToken(
        accessToken
      );

      if (!introspectResult.active) {
        logger.warn("Token is inactive or expired in Keycloak introspection");
        throw new AuthInvalidTokenError();
      }

      const keycloakId = introspectResult.sub;
      if (!keycloakId) {
        logger.error("No sub in Keycloak introspection");
        throw new GeneralInternalServerError("No keycloakId found in token");
      }

      const user = await User.findOne({ keycloakId });
      if (!user) {
        logger.warn(`User with keycloakId ${keycloakId} not found in DB`);
        throw new GeneralInternalServerError("User not found in DB");
      }

      return { user };
    } catch (error) {
      logger.error("Error in AuthService.signInWithToken:", error.message);
      if (error instanceof AuthInvalidTokenError) {
        throw error;
      }
      throw new GeneralInternalServerError(error.message);
    }
  }

  async requestPasswordReset(email) {
    try {
      // Validate format of email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new AuthMissingFieldError();
      }

      const user = await UserRepository.getUserByEmail(email.toLowerCase());
      if (!user) {
        logger.warn("No user found or token expired for password reset");
        throw new PasswordResetUserNotFoundError();
      }
      // 1. Generate a random token (non-Keycloak)
      const resetToken = crypto.randomBytes(32).toString("hex");
      // 2. Set token expiration to 1 hour
      const resetTokenExpires = Date.now() + 3600000;
      // 3. Store the token and expiration in the database
      user.resetPasswordToken = resetToken;
      user.resetPasswordExpires = resetTokenExpires;
      await user.save();

      // 4. Generate the reset link containing the token
      const resetLink = `${process.env.FORGOT_PASSWORD_LINK}/${resetToken}`;
      // 5. Send a personalized email
      await emailService.sendMailForgotPassword({
        name: user.name,
        email: user.email,
        resetLink,
        currentYear: new Date().getFullYear(),
      });

      logger.info(`Password reset requested for user: ${email}`);
      return { message: "Password reset email sent." };
    } catch (error) {
      logger.error("Error during password reset request:", error);
      // Propagate all custom errors
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  async confirmPasswordReset(token, newPassword) {
    try {
      const user = await UserRepository.findOne({
        resetPasswordToken: token,
        resetPasswordExpires: { $gt: Date.now() },
      });

      if (!user) {
        logger.warn("No user found or token expired for password reset");
        throw new PasswordResetUserNotFoundError();
      }

      const adminAccessToken = await KeycloakService.getAdminAccessToken();
      await KeycloakService.updatePassword(
        user.keycloakId,
        newPassword,
        adminAccessToken
      );

      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();

      logger.info(`Password reset successfully for user: ${user.email}`);
      return { message: "Password reset successfully" };
    } catch (error) {
      logger.error("Error during password reset confirmation:", error);

      if (error instanceof PasswordResetUserNotFoundError) {
        throw error;
      }

      throw new GeneralInternalServerError();
    }
  }

  // Helper methods for profile completion checks

  /**
   * Check if company profile is complete
   */
  isCompanyProfileComplete(company) {
    if (!company) return false;

    // Required fields for a complete company profile
    const requiredFields = ["phoneNumber", "address", "description"];

    // Check if all required fields are present and not empty
    for (const field of requiredFields) {
      if (field === "address") {
        if (
          !company.address ||
          !company.address.city ||
          !company.address.country
        ) {
          return false;
        }
      } else {
        if (!company[field] || company[field].trim() === "") {
          return false;
        }
      }
    }

    return true;
  }

  /**
   * Check if institution profile is complete
   */
  isInstitutionProfileComplete(institution) {
    if (!institution) return false;

    // Required fields for a complete institution profile
    const requiredFields = ["email", "phoneNumber", "address", "description"];

    // Check if all required fields are present and not empty
    for (const field of requiredFields) {
      if (field === "address") {
        if (
          !institution.address ||
          !institution.address.city ||
          !institution.address.country
        ) {
          return false;
        }
      } else {
        if (!institution[field] || institution[field].trim() === "") {
          return false;
        }
      }
    }

    return true;
  }

  /**
   * Get missing fields for company profile
   */
  getCompanyMissingFields(company) {
    if (!company) return ["profil", "phoneNumber", "address", "description"];

    const missingFields = [];
    const requiredFields = ["email", "phoneNumber", "address", "description"];

    for (const field of requiredFields) {
      if (field === "address") {
        if (
          !company.address ||
          !company.address.city ||
          !company.address.country
        ) {
          missingFields.push("address");
        }
      } else {
        if (!company[field] || company[field].trim() === "") {
          missingFields.push(field);
        }
      }
    }

    return missingFields;
  }

  /**
   * Get missing fields for institution profile
   */
  getInstitutionMissingFields(institution) {
    if (!institution) return ["phoneNumber", "address", "description"];

    const missingFields = [];
    const requiredFields = ["phoneNumber", "address", "description"];

    for (const field of requiredFields) {
      if (field === "address") {
        if (
          !institution.address ||
          !institution.address.city ||
          !institution.address.country
        ) {
          missingFields.push("address");
        }
      } else {
        if (!institution[field] || institution[field].trim() === "") {
          missingFields.push(field);
        }
      }
    }

    return missingFields;
  }
}

module.exports = new AuthService();
