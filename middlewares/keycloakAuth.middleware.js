const KeycloakService = require("../services/keycloakService");
const User = require("../models/User");
const logger = require("../logger");

/**
 * Middleware to authenticate users with Keycloak
 * Reads tokens from cookies (preferred) or Authorization header (fallback)
 */
const authenticateKeycloak = async (req, res, next) => {
  try {
    // Try to get token from cookies first (new method)
    let token = req.cookies?.accessToken;
    
    // Fallback to Authorization header (old method for backward compatibility)
    if (!token) {
      const authHeader = req.headers.authorization;
      if (authHeader) {
        token = authHeader.split(" ")[1]; // Extract token from "Bearer <token>"
      }
    }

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
      // Decode JWT to see what it claims vs what Keycloak says
      const tokenParts = token.split(".");
      if (tokenParts.length === 3) {
        const payload = JSON.parse(
          Buffer.from(tokenParts[1], "base64").toString()
        );
        const currentTime = Math.floor(Date.now() / 1000);
        const timeUntilExpiry = payload.exp - currentTime;

        logger.info(`Token validation debug:`, {
          jwtExp: payload.exp,
          jwtExpDate: new Date(payload.exp * 1000).toISOString(),
          currentTime: currentTime,
          currentTimeDate: new Date(currentTime * 1000).toISOString(),
          timeUntilExpiry: timeUntilExpiry,
          timeUntilExpiryMinutes: Math.floor(timeUntilExpiry / 60),
          jwtSaysValid: timeUntilExpiry > 0,
          tokenIssuer: payload.iss,
          tokenSubject: payload.sub,
        });
      }

      introspectResult = await KeycloakService.introspectToken(token);

      logger.info(`Keycloak introspection result:`, {
        active: introspectResult.active,
        exp: introspectResult.exp,
        iat: introspectResult.iat,
        currentTimestamp: Math.floor(Date.now() / 1000),
      });
    } catch (keycloakError) {
      logger.error("Keycloak token introspection failed:", keycloakError);
      return res.status(401).json({
        success: false,
        message: "Token validation failed",
      });
    }

    if (!introspectResult.active) {
      logger.warn(
        `Token marked as inactive by Keycloak. Reason might be token lifetime configuration.`
      );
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
