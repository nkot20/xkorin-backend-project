const authService = require("../services/AuthService");
const logger = require("../logger");
const UserRepository = require("../repositories/UserRepository");
const KeycloakService = require("../services/keycloakService");
const Roles = require("../config/role");
const AuthUserExistsError = require("../exceptions/AuthUserExistsError");
const KeycloakCreationFailedError = require("../exceptions/KeycloakCreationFailedError");
const KeycloakServiceUnavailableError = require("../exceptions/KeycloakServiceUnavailableError");
const AdminNotFoundError = require("../exceptions/backoffice/AdminNotFoundError");
const AdminCreationFailedError = require("../exceptions/backoffice/AdminCreationFailedError");
const AdminDeletionFailedError = require("../exceptions/backoffice/AdminDeletionFailedError");
const InvalidAdminDataError = require("../exceptions/backoffice/InvalidAdminDataError");
const NotAnAdminError = require("../exceptions/backoffice/NotAnAdminError");
const MissingAdminIdError = require("../exceptions/backoffice/MissingAdminIdError");
const AdminSignInFailedError = require("../exceptions/backoffice/AdminSignInFailedError");
const AdminAccountInactiveError = require("../exceptions/backoffice/AdminAccountInactiveError");
const AdminAccessDeniedError = require("../exceptions/backoffice/AdminAccessDeniedError");

class BackofficeController {
  /**
   * Create an admin user for the backoffice
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   */
  async createAdmin(req, res) {
    const { username, email, password } = req.body;

    try {
      // Data validation
      if (!username || !email || !password) {
        throw new InvalidAdminDataError();
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new InvalidAdminDataError();
      }

      // Password validation
      if (password.length < 8) {
        throw new InvalidAdminDataError();
      }

      // Check if user already exists
      const existingUser = await UserRepository.getUserByEmail(
        email.toLowerCase()
      );
      if (existingUser) {
        throw new AuthUserExistsError();
      }

      // Variables for cleanup in case of error
      let kcUser = null;
      let adminAccessToken = null;
      let newUser = null;

      try {
        // 1. Get admin token and create user in Keycloak
        adminAccessToken = await KeycloakService.getAdminAccessToken();
        kcUser = await authService.createUserInKeycloak(
          email,
          password,
          adminAccessToken
        );

        // 2. Create user in MongoDB with ADMIN role
        newUser = await UserRepository.createUser({
          name: username,
          email: email.toLowerCase(),
          keycloakId: kcUser.id,
          role: [Roles.ADMIN],
          status: "Active",
          isValided: true,
          alreadyLogin: false,
        });

        // 3. Assign admin role in Keycloak (optional)
        try {
          await KeycloakService.assignRolesToUser(
            kcUser.id,
            ["admin"],
            adminAccessToken
          );
          logger.info(`Admin role assigned in Keycloak for: ${email}`);
        } catch (roleError) {
          logger.warn(
            `Unable to assign admin role in Keycloak for ${email}:`,
            roleError.message
          );
        }

        logger.info(`Admin created successfully: ${email}`, {
          userId: newUser._id,
          keycloakId: kcUser.id,
          role: "ADMIN",
          timestamp: new Date(),
        });

        res.status(201).json({
          message: "Administrator created successfully",
          userId: newUser._id,
          keycloakId: kcUser.id,
          email: email,
          role: "ADMIN",
        });
      } catch (createError) {
        await this.handleCreateAdminError(createError, {
          kcUser,
          adminAccessToken,
          newUser,
          email,
        });
        throw new AdminCreationFailedError();
      }
    } catch (error) {
      return this.handleError(error, req, res);
    }
  }

  /**
   * List all admins
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   */
  async listAdmins(req, res) {
    try {
      const admins = await UserRepository.getUsersByRole(Roles.ADMIN);

      res.status(200).json({
        message: "List of administrators",
        count: admins.length,
        admins: admins.map((admin) => ({
          id: admin._id,
          name: admin.name,
          email: admin.email,
          status: admin.status,
          isValided: admin.isValided,
          createdAt: admin.createdAt,
          updatedAt: admin.updatedAt,
        })),
      });
    } catch (error) {
      return this.handleError(error, req, res);
    }
  }

  /**
   * Delete an administrator
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   */
  async deleteAdmin(req, res) {
    const { adminId } = req.params;

    try {
      if (!adminId) {
        throw new MissingAdminIdError();
      }

      const admin = await UserRepository.getUserById(adminId);
      if (!admin) {
        throw new AdminNotFoundError();
      }

      if (!admin.role.includes(Roles.ADMIN)) {
        throw new NotAnAdminError();
      }

      if (admin.keycloakId) {
        try {
          const adminAccessToken = await KeycloakService.getAdminAccessToken();
          await KeycloakService.deleteUserFromKeycloak(
            admin.keycloakId,
            adminAccessToken
          );
          logger.info(`Admin deleted from Keycloak: ${admin.email}`);
        } catch (keycloakError) {
          logger.warn(
            `Error deleting from Keycloak for ${admin.email}:`,
            keycloakError.message
          );
        }
      }

      await UserRepository.deleteUser(adminId);

      logger.info(`Admin deleted successfully: ${admin.email}`, {
        userId: adminId,
        keycloakId: admin.keycloakId,
        timestamp: new Date(),
      });

      res.status(200).json({
        message: "Administrator deleted successfully",
        deletedAdmin: {
          id: adminId,
          email: admin.email,
          name: admin.name,
        },
      });
    } catch (error) {
      if (
        error instanceof AdminNotFoundError ||
        error instanceof NotAnAdminError ||
        error instanceof MissingAdminIdError
      ) {
        throw error;
      }
      throw new AdminDeletionFailedError();
    }
  }

  /**
   * Sign in as an administrator
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   */
  async signIn(req, res) {
    try {
      const { email, password } = req.body;

      // Validate input
      if (!email || !password) {
        throw new InvalidAdminDataError();
      }

      // Try to authenticate with Keycloak through AuthService
      const authResult = await authService.signin(
        { email, password },
        req.lang || "en"
      );

      // Debug log
      logger.info("Auth Result:", {
        hasAccessToken: !!authResult.accessToken,
        hasRefreshToken: !!authResult.refreshToken,
        hasUser: !!authResult.user,
        fullResult: JSON.stringify(authResult),
      });

      // If we get a message without tokens, it means email confirmation is needed
      if (authResult.message && !authResult.accessToken) {
        throw new AdminSignInFailedError();
      }

      // Verify user exists in our database and is an admin
      const user = authResult.user;

      if (!user) {
        throw new AdminNotFoundError();
      }

      if (!user.role.includes(Roles.ADMIN)) {
        throw new AdminAccessDeniedError();
      }

      if (user.status !== "Active") {
        throw new AdminAccountInactiveError();
      }

      // Update last login if needed
      if (!user.alreadyLogin) {
        await UserRepository.updateUser(user._id, { alreadyLogin: true });
      }

      // Log successful login
      logger.info(`Admin login successful: ${email}`, {
        userId: user._id,
        timestamp: new Date(),
      });

      // Ensure we have the tokens
      if (!authResult.accessToken || !authResult.refreshToken) {
        logger.error("Missing tokens in auth result:", authResult);
        throw new AdminSignInFailedError();
      }

      // Return success response with user info and tokens
      const response = {
        message: "Administrator signed in successfully",
        accessToken: authResult.accessToken,
        refreshToken: authResult.refreshToken,
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
          status: user.status,
        },
      };

      // Debug log
      logger.info("Response being sent:", {
        hasAccessToken: !!response.accessToken,
        hasRefreshToken: !!response.refreshToken,
        user: response.user,
      });

      res.status(200).json(response);
    } catch (error) {
      // Handle specific authentication errors
      if (
        error.message === "Invalid user credentials" ||
        error.message === "invalid_grant"
      ) {
        throw new AdminSignInFailedError();
      }
      return this.handleError(error, req, res);
    }
  }

  /**
   * Register a new institution through backoffice
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   */
  async registerInstitution(req, res) {
    try {
      const { username, email, password, company, agreements, subcategory } =
        req.body;

      // Prepare institution registration data
      const institutionData = {
        username,
        email,
        password,
        type: "institution",
        company,
        agreements,
        subcategory,
      };

      // Use existing AuthService signup method
      const result = await authService.signup(institutionData);

      logger.info(
        `Institution registered successfully through backoffice: ${email}`,
        {
          companyName: company,
          userId: result.userId,
          timestamp: new Date(),
        }
      );

      res.status(201).json({
        message: "Institution registered successfully",
        userId: result.userId,
        companyName: company,
        email: email,
      });
    } catch (error) {
      return this.handleError(error, req, res);
    }
  }

  /**
   * Centralized error handling
   * @param {Error} error - The error to handle
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   */
  handleError(error, req, res) {
    logger.error(`Error occurred:`, {
      error: error.message,
      stack: error.stack,
      email: req.body?.email,
      timestamp: new Date(),
    });

    if (
      error instanceof AuthUserExistsError ||
      error instanceof KeycloakCreationFailedError ||
      error instanceof KeycloakServiceUnavailableError ||
      error instanceof AdminNotFoundError ||
      error instanceof AdminCreationFailedError ||
      error instanceof AdminDeletionFailedError ||
      error instanceof InvalidAdminDataError ||
      error instanceof NotAnAdminError ||
      error instanceof MissingAdminIdError ||
      error instanceof AdminSignInFailedError ||
      error instanceof AdminAccountInactiveError ||
      error instanceof AdminAccessDeniedError
    ) {
      return res.status(error.status).json({
        code: error.code,
        message: error.getMessage(req.lang || "en"),
      });
    }

    // Generic error
    return res.status(500).json({
      code: "INTERNAL_ERROR",
      message: "An unexpected error occurred",
    });
  }

  /**
   * Handle specific admin creation errors with cleanup
   * @param {Error} error - The error that occurred
   * @param {Object} resources - Resources to clean up
   */
  async handleCreateAdminError(
    error,
    { kcUser, adminAccessToken, newUser, email }
  ) {
    logger.error("Error during admin creation, starting cleanup:", {
      error: error.message,
      email,
      hasKeycloakUser: !!kcUser,
      hasMongoUser: !!newUser,
      timestamp: new Date(),
    });

    if (kcUser && kcUser.id && adminAccessToken) {
      try {
        await KeycloakService.deleteUserFromKeycloak(
          kcUser.id,
          adminAccessToken
        );
        logger.info(`Keycloak user ${kcUser.id} deleted following error`);
      } catch (deleteError) {
        logger.error("Error deleting Keycloak user:", {
          error: deleteError.message,
          keycloakId: kcUser.id,
        });
      }
    }

    if (newUser && newUser._id) {
      try {
        await UserRepository.deleteUser(newUser._id);
        logger.info(`MongoDB user ${newUser._id} deleted following error`);
      } catch (deleteError) {
        logger.error("Error deleting MongoDB user:", {
          error: deleteError.message,
          userId: newUser._id,
        });
      }
    }
  }
}

module.exports = new BackofficeController();
