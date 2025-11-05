const crypto = require("crypto");
const authService = require("../../services/AuthService");
const logger = require("../../logger");
const timestamp = new Date();
const CustomError = require("../../exceptions/CustomError");
const GeneralInternalServerError = require("../../exceptions/GeneralInternalServerError");
const AuthInvalidTokenError = require("../../exceptions/AuthInvalidTokenError");
const personRepository = require("../../repositories/PersonRepository");
const CompanyRepository = require("../../repositories/CompanyRepository");
const InstitutionService = require("../../services/InstitutionService");
const RefreshTokenNotProvidedError = require("../../exceptions/RefreshTokenNotProvidedError");
const EmailSendingFailedError = require("../../exceptions/EmailSendingFailedError");
const keycloakService = require("../../services/keycloakService");
const emailService = require("../../services/emailService");
const Roles = require("../../config/role");

const User = require("../../models/User");
const Organization = require("../../models/Organization");
const UserOrganisation = require("../../models/UserOrganisation");
const UserRepository = require("../../repositories/UserRepository");

class AuthController {
  verifyResetToken(token) {
    try {
      return jwt.verify(token, process.env.RESET_PASSWORD_SECRET);
    } catch (error) {
      logger.error("Invalid or expired reset token:", error.message);
      throw new Error("Invalid or expired reset token.");
    }
  }
  async signup(req, res) {
    const { username, email, password, type } = req.body;
    try {
      const result = await authService.signup({
        username,
        email,
        password,
        type,
      });

      res
        .status(201)
        .json({ message: "User successfully created", userId: result.userId });
    } catch (error) {
      logger.error("Error during user signup:", error, {
        timestamp: new Date(),
      });
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res
          .status(500)
          .json({ message: error.message || "Error during user signin." });
      }
    }
  }

  async signupNewModel(req, res) {
    let adminAccessToken = null;
    let keycloakUser = null;
    let savedUser = null;
    let savedOrganization = null;
    let savedUserOrganisation = null;

    try {
      const { username, email, password, type, company } = req.body;

      if (!username || !email || !password || !type) {
        return res.status(400).json({
          success: false,
          message: "Missing username, email, password or type",
        });
      }

      const normalizedEmail = email.toLowerCase();
      const roleConfig = {
        company: {
          appRole: Roles.COMPANY_ADMIN,
          kcRoles: ["company_admin"],
        },
        institution: {
          appRole: Roles.INSTITUTION_ADMIN,
          kcRoles: ["institution_employee"],
          kcFallbackRoles: ["institution_admin"],
        },
      }[type];

      if (!roleConfig) {
        return res.status(400).json({
          success: false,
          message: "Unsupported user type",
        });
      }

      // Basic uniqueness check before attempting to create
      const existing = await UserRepository.getUserByEmail(normalizedEmail);
      if (existing) {
        return res.status(409).json({
          success: false,
          message: "User with this email already exists",
        });
      }

      // Create user in Keycloak first to keep identities in sync
      adminAccessToken = await keycloakService.getAdminAccessToken();
      await keycloakService.createUserInKeycloak(
        normalizedEmail,
        password,
        adminAccessToken
      );
      keycloakUser = await keycloakService.findKeycloakUserByEmail(
        normalizedEmail,
        adminAccessToken
      );

      if (!keycloakUser?.id) {
        throw new Error("Failed to retrieve created Keycloak user");
      }

      // Create the user document; password hashing handled in pre-save hook
      const user = new User({
        name: username,
        email: normalizedEmail,
        password,
        type, // must be one of enum: 'company' | 'institution'
        keycloakId: keycloakUser.id,
        role: [roleConfig.appRole],
      });

      savedUser = await user.save();

      // Create Organization with minimal required fields
      const legalName = (company && company.trim()) || username;
      const org = new Organization({
        self_organization: true,
        legalName,
        commercialName: legalName,
        address: {},
        email: normalizedEmail,
        phone: "",
        status: "Active",
      });
      savedOrganization = await org.save();

      // Create UserOrganisation link
      const userOrg = new UserOrganisation({
        organisation_id: savedOrganization._id,
        user_id: savedUser._id,
        role: "admin",
        function: "owner",
        status: "active",
      });
      savedUserOrganisation = await userOrg.save();

      try {
        await keycloakService.assignRolesToUser(
          keycloakUser.id,
          roleConfig.kcRoles,
          adminAccessToken
        );
      } catch (roleError) {
        if (roleConfig.kcFallbackRoles?.length) {
          logger.warn(
            "Primary Keycloak role assignment failed, attempting fallback:",
            roleError.message
          );
          await keycloakService.assignRolesToUser(
            keycloakUser.id,
            roleConfig.kcFallbackRoles,
            adminAccessToken
          );
        } else {
          throw roleError;
        }
      }

      // Authenticate user and send validation email
      try {
        const token = await keycloakService.authenticateUser(
          normalizedEmail,
          password
        );

        // Update user with validation token
        savedUser.validationExpirationToken = new Date(Date.now() + 3600000); // 1 hour
        savedUser.validationToken = token.access_token;
        savedUser.validLink = `${process.env.CONFIRM_ACCOUNT_LINK}/${token.access_token}`;
        await savedUser.save();

        // Determine user profile based on type
        const userProfile = type === "company" ? "Resource Seeker" : "Program Provider";

        // Send validation email
        const emailData = {
          name: username,
          email: normalizedEmail,
          validLink: `${process.env.CONFIRM_ACCOUNT_LINK}/${token.access_token}`,
          currentYear: new Date().getFullYear(),
          userProfile,
        };

        emailService.sendMailForValidateEmail(emailData);
        logger.info(`Validation email sent to ${normalizedEmail}`);
      } catch (emailError) {
        logger.warn("Failed to send validation email:", emailError);
        // Don't fail the signup if email fails
      }

      return res.status(201).json({
        success: true,
        user: savedUser.toJSON(),
        organization: savedOrganization,
        userOrganization: savedUserOrganisation,
      });
    } catch (error) {
      // Cleanup resources created before the failure to keep systems consistent
      try {
        if (savedUserOrganisation?._id) {
          await UserOrganisation.deleteOne({ _id: savedUserOrganisation._id });
        }
        if (savedOrganization?._id) {
          await Organization.deleteOne({ _id: savedOrganization._id });
        }
        if (savedUser?._id) {
          await User.deleteOne({ _id: savedUser._id });
        }

        if (adminAccessToken) {
          const keycloakIdToDelete = keycloakUser?.id;
          if (keycloakIdToDelete) {
            await keycloakService.deleteUserFromKeycloak(
              keycloakIdToDelete,
              adminAccessToken
            );
          } else if (req.body?.email) {
            try {
              const existingKeycloakUser =
                await keycloakService.findKeycloakUserByEmail(
                  req.body.email.toLowerCase(),
                  adminAccessToken
                );
              if (existingKeycloakUser?.id) {
                await keycloakService.deleteUserFromKeycloak(
                  existingKeycloakUser.id,
                  adminAccessToken
                );
              }
            } catch (cleanupError) {
              logger.warn(
                "Unable to cleanup Keycloak user:",
                cleanupError.message
              );
            }
          }
        }
      } catch (cleanupError) {
        logger.warn(
          "Partial cleanup failure during signupNewModel:",
          cleanupError.message
        );
      }

      // Handle duplicate key error gracefully if it occurs at DB level
      if (error && error.code === 11000) {
        // Extract which field caused the duplicate key error
        const duplicateField = error.keyValue
          ? Object.keys(error.keyValue)[0]
          : "unknown";
        const duplicateValue = error.keyValue
          ? error.keyValue[duplicateField]
          : "";

        logger.warn(
          `Duplicate key error on field '${duplicateField}': ${duplicateValue}`
        );

        let message = "This user already exists";
        if (duplicateField === "email") {
          message = "User with this email already exists";
        } else if (duplicateField === "keycloakId") {
          message = "This Keycloak account is already registered";
        }

        return res.status(409).json({
          success: false,
          message,
          field: duplicateField,
        });
      }

      // Handle Keycloak errors (409 conflict or other HTTP errors)
      if (error?.response?.status) {
        const status = error.response.status;
        const keycloakError = error.response?.data?.errorMessage || error.response?.data?.error;

        logger.error(`Keycloak error (${status}):`, keycloakError || error.message);

        if (status === 409) {
          return res.status(409).json({
            success: false,
            message: "User with this email already exists in Keycloak",
          });
        }

        // Other Keycloak errors
        return res.status(status).json({
          success: false,
          message: keycloakError || "Error communicating with authentication service",
        });
      }

      logger.error("Error during signupNewModel:", {
        message: error.message,
        stack: error.stack,
        code: error.code,
      });

      return res.status(500).json({
        success: false,
        message: error.message || "Internal server error during signup",
      });
    }
  }

  async signin(req, res) {
    try {
      const lang = req.lang;
      const credentials = req.body;
      const result = await authService.signin(credentials, lang);

      // If tokens are present, set them as httpOnly cookies
      if (result.tokens) {
        const { access_token, refresh_token, expires_in } = result.tokens;

        // Set access token cookie (expires based on expires_in from Keycloak)
        res.cookie("accessToken", access_token, {
          httpOnly: true,
          sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
          sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
          maxAge: expires_in * 1000, // Convert seconds to milliseconds
        });

        // Set refresh token cookie (expires in 2 days)
        const twoDaysInMilliseconds = 2 * 24 * 60 * 60 * 1000; // 2 days * 24 hours * 60 minutes * 60 seconds * 1000 ms
        res.cookie("refreshToken", refresh_token, {
          httpOnly: true,
          sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
          maxAge: twoDaysInMilliseconds,
        });
        // Remove tokens from response, only return user data
        delete result.tokens;
      }

      res.status(200).json(result);
    } catch (error) {
      logger.error("Error during user signin:", error, {
        timestamp: new Date(),
      });

      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({ message: error || "Error during user signin." });
      }
    }
  }

  async refresh(req, res) {
    try {
      const refreshToken = req.cookies?.refreshToken;

      if (!refreshToken) {
        return res.status(401).json({
          success: false,
          code: "REFRESH_TOKEN_MISSING",
          message: "Refresh token not found in cookies",
        });
      }

      // Get new tokens from Keycloak
      const newTokens = await authService.refreshTokenWithKeycloak(
        refreshToken
      );

      // Set new tokens as httpOnly cookies
      const { access_token, refresh_token, expires_in } = newTokens;

      // Set new access token cookie
      res.cookie("accessToken", access_token, {
        httpOnly: true,
        sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
        sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
        maxAge: expires_in * 1000,
      });

      // Set new refresh token cookie (expires in 2 days)
      const twoDaysInMilliseconds = 2 * 24 * 60 * 60 * 1000; // 2 days * 24 hours * 60 minutes * 60 seconds * 1000 ms
      res.cookie("refreshToken", refresh_token, {
        httpOnly: true,
        sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
        maxAge: twoDaysInMilliseconds,
      });

      logger.info(`🍪 Tokens refreshed successfully`);

      res.status(200).json({
        success: true,
        message: "Tokens refreshed successfully",
      });
    } catch (error) {
      logger.error("Error during token refresh:", error);

      // Clear invalid refresh token cookie
      res.clearCookie("refreshToken", {
        httpOnly: true,
        sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
        sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
      });

      if (error instanceof CustomError) {
        return res.status(401).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }

      res.status(401).json({
        success: false,
        code: "REFRESH_TOKEN_INVALID",
        message: "Invalid or expired refresh token",
      });
    }
  }

  async logout(req, res) {
    try {
      // Clear cookies
      res.clearCookie("accessToken", {
        httpOnly: true,
        sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
        sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
      });

      res.clearCookie("refreshToken", {
        httpOnly: true,
        sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
        sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
      });

      logger.info(`🍪 Cookies cleared for logout`);

      res.status(200).json({
        success: true,
        message: "Successfully logged out",
      });
    } catch (error) {
      logger.error("Error during logout:", error);
      res.status(500).json({
        success: false,
        message: "Error during logout",
      });
    }
  }

  async confirmEmail(token) {
    try {
      const user = await User.findOne({
        validationToken: token,
      });
      if (!user) {
        logger.error("No user found", { timestamp: timestamp });
        throw new Error("User not found");
      }

      user.isValided = true;
      user.validationToken = undefined;
      user.validationExpirationToken = undefined;

      const resetToken = crypto.randomBytes(20).toString("hex");
      user.resetToken = resetToken;
      user.resetTokenExpiration = Date.now() + 3600000;

      const result = await user.save();

      if (!result) {
        logger.error("Unable to validate email for user " + user.email, {
          timestamp: timestamp,
        });
        throw new Error("Unable to validate user email");
      }

      logger.info("Email successfully validated for user " + user.email, {
        timestamp: timestamp,
      });
      return result;
    } catch (error) {
      logger.error("Error validating email", error, { timestamp: timestamp });
      throw error;
    }
  }

  async updatePasswordInKeycloak(user, newPassword) {
    try {
      const KEYCLOAK_BASE_URL = keycloakConfig["auth-server-url"].replace(
        /\/$/,
        ""
      );
      const KEYCLOAK_REALM = keycloakConfig.realm;
      const ADMIN_CLIENT_ID = keycloakConfig.admin_client_id;
      const ADMIN_CLIENT_SECRET = keycloakConfig.admin_client_secret;

      const tokenResponse = await axios.post(
        `${KEYCLOAK_BASE_URL}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/token`,
        new URLSearchParams({
          grant_type: "client_credentials",
          client_id: ADMIN_CLIENT_ID,
          client_secret: ADMIN_CLIENT_SECRET,
        }),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
      );

      const adminAccessToken = tokenResponse.data.access_token;

      const getUserResponse = await axios.get(
        `${KEYCLOAK_BASE_URL}/admin/realms/${KEYCLOAK_REALM}/users?email=${encodeURIComponent(
          user.email.toLowerCase()
        )}`,
        { headers: { Authorization: `Bearer ${adminAccessToken}` } }
      );

      const kcUser = getUserResponse.data.find(
        (u) => u.email.toLowerCase() === user.email.toLowerCase()
      );
      if (!kcUser) {
        throw new Error("User not found in Keycloak");
      }

      await axios.put(
        `${KEYCLOAK_BASE_URL}/admin/realms/${KEYCLOAK_REALM}/users/${kcUser.id}/reset-password`,
        {
          type: "password",
          temporary: false,
          value: newPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${adminAccessToken}`,
            "Content-Type": "application/json",
          },
        }
      );
    } catch (error) {
      logger.error(
        "Error updating password in Keycloak:",
        error.response?.data || error.message
      );
      throw new Error("Error updating password.");
    }
  }

  // async logout(req, res, next) {
  //   try {
  //     const refreshToken = req.headers["x-refresh-token"];
  //     if (!refreshToken) {
  //       return res.status(400).json({ message: "Missing refresh token." });
  //     }

  //     try {
  //       await authService.logout(refreshToken);
  //       return res.status(200).json({ message: "Logout successful." });
  //     } catch (error) {
  //       if (error instanceof AuthInvalidTokenError) {
  //         return res.status(401).json({
  //           code: error.code,
  //           message: error.getMessage(req.lang),
  //         });
  //       }
  //       throw error; // Rethrow for general error handling
  //     }
  //   } catch (error) {
  //     logger.error("Error during logout:", error.message || error);
  //     if (error instanceof CustomError) {
  //       res.status(error.status).json({
  //         code: error.code,
  //         message: error.getMessage(req.lang),
  //       });
  //     } else {
  //       res.status(500).json({ message: error.message || "Failed to logout." });
  //     }
  //   }
  // }

  async resetPassword(req, res) {
    try {
      const { email, oldPassword, newPassword } = req.body;
      const response = await authService.resetPassword(
        email,
        oldPassword,
        newPassword
      );
      return res.status(200).json(response);
    } catch (error) {
      logger.error("Error during password reset:", error);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({ message: error || "Failed to reset password." });
      }
    }
  }

  async isTokenValid(req, res) {
    try {
      // Try to get accessToken from cookies first, then fallback to headers
      const accessToken = req.cookies?.accessToken || req.headers["x-access-token"];

      if (!accessToken || accessToken === "null") {
        logger.warn("Access token not provided in cookies or headers");
        return res.status(400).json({
          message: "Access token is required",
        });
      }

      // Validate the token and retrieve the user
      const user = await authService.isTokenValid(accessToken);

      // Respond with user information
      return res.status(200).json({
        message: "Token is valid",
        user,
      });
    } catch (error) {
      logger.error("Error validating token:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        return res
          .status(500)
          .json({ message: error || "Error during validation." });
      }
    }
  }

  async refreshToken(req, res) {
    try {
      const refreshToken = req.headers["x-refresh-token"];

      if (!refreshToken) {
        throw new RefreshTokenNotProvidedError();
      }

      const tokens = await authService.refreshToken(refreshToken);

      return res.status(200).json({
        message: "Access token refreshed successfully",
        ...tokens,
      });
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        logger.error("Error while refreshing token:", error);
        throw new RefreshTokenNotProvidedError();
      }
    }
  }

  async signInWithToken(req, res, next) {
    try {
      const authHeader = req.headers.authorization || "";
      const accessToken = authHeader.split(" ")[1];

      if (!accessToken) {
        logger.warn("Missing access token in headers");
        return res
          .status(401)
          .json({ message: "Missing or invalid access token." });
      }

      const { user } = await authService.signInWithToken(accessToken);

      if (user.role && user.role.includes("COMPANY_ADMIN")) {
        const person = await personRepository.findPersonByEmail(user.email);
        const company = await CompanyRepository.getCompany(
          person.company_id[0]
        );
        const newUser = { ...user.toObject(), company, person };
        return res.json({
          message: "Authentication with token successful",
          accessToken,
          user: newUser,
        });
      }

      if (
        user.role &&
        (user.role.includes("INSTITUTION_ADMIN") ||
          user.role.includes("INSTITUTION_EMPLOYEE"))
      ) {
        const institution = await InstitutionService.getInstitutionByAdminId(
          user._id
        );
        const newUser = { ...user.toObject(), institution };
        return res.json({
          message: "Authentication with token successful",
          accessToken,
          user: newUser,
        });
      }

      return res.json({
        message: "Authentication with token successful",
        accessToken,
        user,
      });
    } catch (error) {
      logger.error("Error in signInWithToken:", error.message || error);

      if (error instanceof AuthInvalidTokenError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      }
      throw new GeneralInternalServerError();
    }
  }

  async forgotPassword(req, res) {
    const timestamp = new Date().toISOString();
    try {
      const { email } = req.body;

      // Call the service to request password reset
      await authService.requestPasswordReset(email);

      logger.info(`Password reset email sent to ${email}`, { timestamp });
      return res.status(200).json({
        message: "An email for reseting the password have been sent.",
      });
    } catch (error) {
      logger.error("Error in forgotPassword:", error);
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }
    }
  }

  async confirmPasswordReset(req, res) {
    const timestamp = new Date().toISOString();
    try {
      const { token, newPassword } = req.body;

      // Call the service to confirm password reset
      await authService.confirmPasswordReset(token, newPassword);

      logger.info(`Password successfully reset for token: ${token}`, {
        timestamp,
      });
      return res.status(200).json({ message: "Password successfully reset." });
    } catch (error) {
      if (error instanceof AuthInvalidTokenError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      }
      logger.error("Error in confirmPasswordReset:", error);
      // Pass the error to the global error-handling middleware
    }
  }

  async resendConfirmationEmail(req, res) {
    try {
      const { email } = req.body;
      const resultMessage = await authService.resendConfirmationEmail(email);

      return res.status(200).json({ message: "Email resend", resultMessage });
    } catch (error) {
      if (error instanceof EmailSendingFailedError) {
        throw error;
      }
      logger.error("Error resend mail:", error);
    }
  }
}

module.exports = new AuthController();
