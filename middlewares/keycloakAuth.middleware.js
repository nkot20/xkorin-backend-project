const KeycloakService = require("../services/keycloakService");
const User = require("../models/User");
const logger = require("../logger");

/**
 * Middleware pour authentifier les utilisateurs avec Keycloak
 * Vérifie uniquement les tokens Keycloak valides
 */
const authenticateKeycloak = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const token = authHeader.split(" ")[1]; // Extract token from "Bearer <token>"

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // Reject temporary tokens - they should not be used
    if (token.startsWith("temp_")) {
      return res.status(401).json({
        success: false,
        message:
          "Temporary tokens are not supported. Please authenticate with a valid Keycloak token.",
      });
    }

    // Validate token with Keycloak
    let introspectResult;
    try {
      introspectResult = await KeycloakService.introspectToken(token);
    } catch (keycloakError) {
      logger.error("Keycloak token introspection failed:", keycloakError);
      return res.status(401).json({
        success: false,
        message: "Token validation failed",
      });
    }

    if (!introspectResult.active) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    const keycloakId = introspectResult.sub;
    if (!keycloakId) {
      return res.status(401).json({
        success: false,
        message: "Invalid token format",
      });
    }

    // Find user in MongoDB by keycloakId
    const user = await User.findOne({ keycloakId });
    if (!user) {
      logger.warn(`User with keycloakId ${keycloakId} not found in database`);
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    // Attach user to request with id field (required by JuryPermissions)
    req.user = {
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      keycloakId: user.keycloakId,
    };

    next();
  } catch (error) {
    logger.error("Error in Keycloak authentication middleware:", error);
    return res.status(401).json({
      success: false,
      message: "Authentication failed",
    });
  }
};

module.exports = authenticateKeycloak;
