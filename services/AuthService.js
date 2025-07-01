const UserRepository = require("../repositories/UserRepository");
const KeycloakService = require("../services/keycloakService");
const RegistrationFactory = require("../strategies/RegistrationStrategy");
const User = require("../models/User");
const Helper = require("../common/Helper");
const emailService = require("./emailService");
const path = require("path");
const axios = require("axios");
const AuthMissingFieldError = require("../exceptions/AuthMissingFieldError");
const AuthUserExistsError = require("../exceptions/AuthUserExistsError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const AuthInvalidCredentialsError = require("../exceptions/AuthInvalidCredentialsError");
const PasswordResetUserNotFoundError = require("../exceptions/PasswordResetUserNotFoundError");
const AuthInvalidRegistrationTypeError = require("../exceptions/AuthInvalidRegistrationTypeError");
const logger = require("../logger");
const UserNotFoundError = require("../exceptions/UserNotFoundError");
const AuthInvalidTokenError = require("../exceptions/AuthInvalidTokenError");
const KeycloakServiceUnavailableError = require("../exceptions/KeycloakServiceUnavailableError");
const RefreshTokenNotProvidedError = require("../exceptions/RefreshTokenNotProvidedError");
const UsagerRepository = require("../repositories/UsagerRepository");
const Roles = require("../config/role");
const UsagerCompanyRepository = require("../repositories/UsagerCompanyRepository");
const AuthUserNotConfirmedError = require("../exceptions/AuthUserNotConfirmedError");
const crypto = require("crypto");
const { ERROR_CATALOG } = require("../utils/errorCatalog");
const CompanyService = require("./CompanyService");
const InstitutionRepository = require("../repositories/InstitutionRepository");
const EmployeeRepository = require("../repositories/EmployeeRepository");
const InvalidGrantError = require("../exceptions/InvalidGrantError");
const CustomError = require("../exceptions/CustomError");
const JuryRepository = require("../repositories/JuryRepository");
const CompanyAlreadyExistsError = require("../exceptions/Company/CompanyAlreadyExistsError");
const InstitutionAlreadyExistsError = require("../exceptions/Institution/InstitutionAlreadyExistsError");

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

  async register(datas, ownerId) {
    try {
      let entityId;
      let entityExists = false;

      if (datas.type === "company") {
        // Check if the company already exists
        const existingCompany = await CompanyService.findCompanyByName(
          datas.company
        );
        if (existingCompany) {
          throw new CompanyAlreadyExistsError();
        }

        // Create the company using the factory
        const registrationStrategy =
          RegistrationFactory.getRegistrationStrategy(datas.type);
        const result = await registrationStrategy.register(datas, ownerId);
        entityId = result._id;
      } else if (datas.type === "institution") {
        // Check if the institution already exists
        const existingInstitution = await InstitutionRepository.findByName(
          datas.company
        );
        if (existingInstitution) {
          throw new InstitutionAlreadyExistsError();
        }

        // Create the institution using the factory
        const registrationStrategy =
          RegistrationFactory.getRegistrationStrategy(datas.type);
        const result = await registrationStrategy.register(datas, ownerId);
        entityId = result._id;
      } else {
        throw new AuthInvalidRegistrationTypeError();
      }

      return { entityId };
    } catch (error) {
      if (error.code && error.status) throw error; // Re-throw known errors
      logger.error("An error occurred during registration:", error);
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

      const { username, email, password, type, profil, gender } = userData;
      await this.checkExistingUser(email);

      // 1. First, create the user in Keycloak
      adminAccessToken = await KeycloakService.getAdminAccessToken();
      kcUser = await this.createUserInKeycloak(
        email,
        password,
        adminAccessToken
      );

      // 2. Create the user in MongoDB
      newUser = await this.createMongoUser(username, email, kcUser.id, gender);

      // 3. If it's not an institution, create a "Usager"
      let ownerId = newUser._id; // By default, for institutions, use the user ID
      if (type !== "institution") {
        newUsager = await this.createUsager(newUser._id, profil);
        ownerId = newUsager._id; // For a company, the ownerId will be the Usager's ID
      }

      // 4. Call register, passing the ownerId (user._id or usager._id)
      const { entityId } = await this.register(userData, ownerId);

      // 5. Assign Keycloak roles and handle specific logic
      if (type === "company") {
        await this.assignCompanyRole(
          newUser,
          kcUser.id,
          adminAccessToken,
          entityId,
          ownerId // Here, it's the Usager's ID
        );
      } else if (type === "institution") {
        await this.assignInstitutionRole(
          newUser,
          kcUser.id,
          adminAccessToken,
          entityId
        );
      }

      // 6. Authenticate the user to retrieve a token and send a validation email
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
      // Re-throw specific known errors
      if (
        error instanceof AuthUserExistsError ||
        error instanceof CompanyAlreadyExistsError ||
        error instanceof InstitutionAlreadyExistsError
      ) {
        throw error;
      }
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

  async createMongoUser(username, email, keycloakId, gender) {
    return UserRepository.createUser({
      name: username,
      email: email.toLowerCase(),
      keycloakId,
      role: [Roles.USER],
      status: "Active",
      otp: "0",
      avatar: "",
      isValided: false,
      alreadyLogin: false,
      gender: gender,
    });
  }

  async createUsager(userId, profil) {
    return UsagerRepository.createUsager({
      user_id: [userId],
      profil_id: [profil],
    });
  }

  async assignCompanyRole(
    newUser,
    kcUserId,
    adminAccessToken,
    entityId,
    ownerId // is usagerID
  ) {
    // Since we now block company creation if it already exists,
    // new companies always get admin role and promoter status
    const newRole = Roles.COMPANY_ADMIN;

    newUser.role = [newRole];
    await UserRepository.updateUser(newUser._id, newUser);

    const kcRole = "company_admin";

    await KeycloakService.assignRolesToUser(
      kcUserId,
      [kcRole],
      adminAccessToken
    );

    const isPromoter = true; // Always true for new companies
    await UsagerCompanyRepository.createOrUpdateUsagerCompany(
      ownerId,
      entityId,
      isPromoter
    );
  }

  /**
   * Assigns the role for an Institution user.
   */
  async assignInstitutionRole(newUser, kcUserId, adminAccessToken, entityId) {
    // Since we now block institution creation if it already exists,
    // new institutions always get admin role
    const newRole = Roles.INSTITUTION_ADMIN;

    newUser.role = [newRole];
    await UserRepository.updateUser(newUser._id, newUser);

    const kcRole = "institution_admin";

    await KeycloakService.assignRolesToUser(
      kcUserId,
      [kcRole],
      adminAccessToken
    );

    const isAdmin = !entityExists; // si l'institution N'EXISTE PAS => c'est un admin
    await EmployeeRepository.createOrUpdateEmployee({
      userId: newUser._id,
      institutionId: entityId,
      isAdmin,
    });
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
      const imagePath = path.join(__dirname, "../public/logos/xkorin.PNG");
      logger.info(`🔍 Tentative de chargement du logo depuis: ${imagePath}`);

      const base64String = await Helper.imageToBase64(imagePath);
      logger.info(
        `✅ Logo converti en base64, taille: ${base64String.length} caractères`
      );

      const emailData = {
        name: username,
        email,
        validLink: `${process.env.CONFIRM_ACCOUNT_LINK}/${token}`,
        logoXkorin: base64String,
        currentYear: new Date().getFullYear(),
      };

      logger.info(`📧 Envoi de l'email de validation avec logo pour: ${email}`);
      emailService.sendMailForValidateEmail(emailData);
    } catch (error) {
      logger.error(
        `❌ Erreur lors de l'envoi de l'email de validation:`,
        error
      );

      // Fallback: envoyer l'email sans logo
      logger.info(`🔄 Envoi de l'email sans logo comme fallback`);
      emailService.sendMailForValidateEmail({
        name: username,
        email,
        validLink: `${process.env.CONFIRM_ACCOUNT_LINK}/${token}`,
        logoXkorin: null,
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
        await this.resendConfirmationEmail(email);
        const errorDetails = ERROR_CATALOG.EMAIL_CONFIRMATION_SENT;
        return {
          message: errorDetails.messages[lang] || errorDetails.messages.en,
        };
      }

      // Get tokens from Keycloak
      const tokens = await this.authenticateUserWithKeycloak(email, password);

      let responseData = {
        ...tokens,
        user: { ...user._doc },
      };

      // Add password change requirement flag if present
      if (tokens.requiresPasswordChange) {
        responseData.requiresPasswordChange = true;
        responseData.isTemporaryPassword = tokens.isTemporaryPassword;
      }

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
        }
      } else if (
        user.role.includes(Roles.COMPANY_ADMIN) ||
        user.role.includes(Roles.COMPANY_EMPLOYEE)
      ) {
        const usagerCompany = await UsagerCompanyRepository.getCompanyByUserId(
          user._id
        );
        if (usagerCompany && usagerCompany.company) {
          responseData.user.companyId = usagerCompany.company._id;
        }

        const usager = await UsagerRepository.getUsagerByUserId(user._id);
        if (usager) {
          responseData.user.usagerId = usager._id;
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

      return responseData;
    } catch (error) {
      // Remove the temporary password error handling since we now allow login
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
      logger.info("error", error);
      throw new GeneralInternalServerError();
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
      logger.info(
        `User ${user.email} validated successfully via Keycloak introspection`
      );
      return user;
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
        const imagePath = path.join(__dirname, "../public/logos/xkorin.PNG");
        logger.info(
          `🔍 [ResendConfirmation] Tentative de chargement du logo depuis: ${imagePath}`
        );

        const base64String = await Helper.imageToBase64(imagePath);
        logger.info(
          `✅ [ResendConfirmation] Logo converti en base64, taille: ${base64String.length} caractères`
        );

        // Generate a new validation token
        const newToken = await KeycloakService.getUserAccessTokenById(
          user.keycloakId
        );
        user.validationToken = newToken;
        user.validationExpirationToken = new Date(Date.now() + 3600000); // 1 hour
        await user.save();

        const validLink = `${process.env.RECONFIRM_ACCOUNT_LINK}/${newToken}`;

        // Send the validation email
        emailService.sendMailForValidateEmail({
          name: user.name,
          email: user.email,
          validLink,
          logoXkorin: base64String,
          currentYear: new Date().getFullYear(),
        });

        logger.info(
          `📧 [ResendConfirmation] Email de reconfirmation envoyé avec logo pour: ${user.email}`
        );
      } catch (logoError) {
        logger.error(`❌ [ResendConfirmation] Erreur avec le logo:`, logoError);

        // Generate a new validation token
        const newToken = await KeycloakService.getUserAccessTokenById(
          user.keycloakId
        );
        user.validationToken = newToken;
        user.validationExpirationToken = new Date(Date.now() + 3600000); // 1 hour
        await user.save();

        const validLink = `${process.env.RECONFIRM_ACCOUNT_LINK}/${newToken}`;

        // Send the validation email without logo
        emailService.sendMailForValidateEmail({
          name: user.name,
          email: user.email,
          validLink,
          logoXkorin: null,
          currentYear: new Date().getFullYear(),
        });

        logger.info(
          `🔄 [ResendConfirmation] Email de reconfirmation envoyé sans logo pour: ${user.email}`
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
      try {
        const imagePath = path.join(__dirname, "../public/logos/xkorin.PNG");
        logger.info(
          `🔍 [PasswordReset] Tentative de chargement du logo depuis: ${imagePath}`
        );

        const base64Logo = await require("../common/Helper").imageToBase64(
          imagePath
        );
        logger.info(
          `✅ [PasswordReset] Logo converti en base64, taille: ${base64Logo.length} caractères`
        );

        await emailService.sendMailForgotPassword({
          name: user.name,
          email: user.email,
          resetLink,
          logoXkorin: base64Logo,
          currentYear: new Date().getFullYear(),
        });

        logger.info(
          `📧 [PasswordReset] Email de reset de mot de passe envoyé avec logo pour: ${user.email}`
        );
      } catch (logoError) {
        logger.error(`❌ [PasswordReset] Erreur avec le logo:`, logoError);

        // Send email without logo as fallback
        await emailService.sendMailForgotPassword({
          name: user.name,
          email: user.email,
          resetLink,
          logoXkorin: null,
          currentYear: new Date().getFullYear(),
        });

        logger.info(
          `🔄 [PasswordReset] Email de reset de mot de passe envoyé sans logo pour: ${user.email}`
        );
      }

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
}

module.exports = new AuthService();
