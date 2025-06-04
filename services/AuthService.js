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
        const existingCompany = await CompanyService.getCompanyByName(
          datas.company
        );
        if (existingCompany) {
          entityId = existingCompany._id;
          entityExists = true;
        } else {
          // Create the company using the factory
          const registrationStrategy =
            RegistrationFactory.getRegistrationStrategy(datas.type);
          const result = await registrationStrategy.register(datas, ownerId);
          entityId = result._id;
        }
      } else if (datas.type === "institution") {
        // Check if the institution already exists
        const existingInstitution = await InstitutionRepository.findByName(
          datas.company
        );
        if (existingInstitution) {
          entityId = existingInstitution._id;
          entityExists = true;
        } else {
          // Create the institution using the factory
          const registrationStrategy =
            RegistrationFactory.getRegistrationStrategy(datas.type);
          const result = await registrationStrategy.register(datas, ownerId);
          entityId = result._id;
        }
      } else {
        throw new AuthInvalidRegistrationTypeError();
      }

      return { entityId, entityExists };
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

      const { username, email, password, type, profil } = userData;
      await this.checkExistingUser(email);

      // 1. First, create the user in Keycloak
      adminAccessToken = await KeycloakService.getAdminAccessToken();
      kcUser = await this.createUserInKeycloak(
        email,
        password,
        adminAccessToken
      );

      // 2. Create the user in MongoDB
      newUser = await this.createMongoUser(username, email, kcUser.id);

      // 3. If it's not an institution, create a "Usager"
      let ownerId = newUser._id; // By default, for institutions, use the user ID
      if (type !== "institution") {
        newUsager = await this.createUsager(newUser._id, profil);
        ownerId = newUsager._id; // For a company, the ownerId will be the Usager's ID
      }

      // 4. Call register, passing the ownerId (user._id or usager._id)
      const { entityId, entityExists } = await this.register(userData, ownerId);

      // 5. Assign Keycloak roles and handle specific logic
      if (type === "company") {
        await this.assignCompanyRole(
          newUser,
          kcUser.id,
          adminAccessToken,
          entityExists,
          entityId,
          ownerId // Here, it's the Usager's ID
        );
      } else if (type === "institution") {
        await this.assignInstitutionRole(
          newUser,
          kcUser.id,
          adminAccessToken,
          entityExists,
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
      throw error instanceof AuthUserExistsError
        ? error
        : new GeneralInternalServerError();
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
          `User with ID ${kcUser.id} deleted from Keycloak due to failure during the process.`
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
          `User with ID ${newUser._id} deleted from Mongo due to failure during the process.`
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

  async createMongoUser(username, email, keycloakId) {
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
    entityExists,
    entityId,
    ownerId // is usagerID
  ) {
    const newRole = entityExists ? Roles.COMPANY_EMPLOYEE : Roles.COMPANY_ADMIN;

    newUser.role = [newRole];
    await UserRepository.updateUser(newUser._id, newUser);

    const kcRole = entityExists ? "company_employee" : "company_admin";

    await KeycloakService.assignRolesToUser(
      kcUserId,
      [kcRole],
      adminAccessToken
    );

    const isPromoter = !entityExists;
    await UsagerCompanyRepository.createOrUpdateUsagerCompany(
      ownerId,
      entityId,
      isPromoter
    );
  }

  /**
   * Assigns the role for an Institution user.
   */
  async assignInstitutionRole(
    newUser,
    kcUserId,
    adminAccessToken,
    entityExists,
    entityId
  ) {
    const newRole = entityExists
      ? Roles.INSTITUTION_EMPLOYEE
      : Roles.INSTITUTION_ADMIN;

    newUser.role = [newRole];
    await UserRepository.updateUser(newUser._id, newUser);

    const kcRole = entityExists ? "institution_employee" : "institution_admin";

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
    const imagePath = path.join(__dirname, "../public/logos/xkorin.PNG");
    const base64String = await Helper.imageToBase64(imagePath);
    emailService.sendMailForValidateEmail({
      name: username,
      email,
      validLink: `${process.env.CONFIRM_ACCOUNT_LINK}/${token}`,
      logoXkorin: base64String,
    });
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
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        user: { ...user._doc },
      };

      if (
        user.role.includes(Roles.INSTITUTION_ADMIN) ||
        user.role.includes(Roles.INSTITUTION_EMPLOYEE)
      ) {
        const institution = await InstitutionRepository.findByAdminId(user._id);
        if (institution) {
          responseData.user.institutionId = institution._id;
        }

        const employee = await EmployeeRepository.getEmployeeByUserId(user._id);
        if (employee) {
          responseData.user.employeeId = employee._id;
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
      }

      return responseData;
    } catch (error) {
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
      if (error.response && error.response.status === 401) {
        throw new AuthInvalidCredentialsError();
      }

      throw error;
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

      const imagePath = path.join(__dirname, "../public/logos/xkorin.PNG");
      const base64String = await Helper.imageToBase64(imagePath);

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
      });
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
      const imagePath = path.join(__dirname, "../public/logos/xkorin.PNG");
      const base64Logo = await require("../common/Helper").imageToBase64(
        imagePath
      );

      await emailService.sendMailForgotPassword({
        name: user.name,
        email: user.email,
        resetLink,
        logoXkorin: base64Logo,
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
}

module.exports = new AuthService();
