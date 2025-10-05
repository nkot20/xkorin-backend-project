const KeycloakService = require("../services/keycloakService");
const logger = require("../logger");

/**
 * Middleware to handle automatic token refresh when tokens are close to expiration
 */
const refreshTokenHandler = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return next();
    }

    const token = authHeader.split(" ")[1];

    if (!token || token.startsWith("temp_")) {
      return next();
    }

    // Decode JWT to check expiration
    const tokenParts = token.split(".");
    if (tokenParts.length === 3) {
      const payload = JSON.parse(
        Buffer.from(tokenParts[1], "base64").toString()
      );
      const currentTime = Math.floor(Date.now() / 1000);
      const timeUntilExpiry = payload.exp - currentTime;

      // If token expires in less than 5 minutes (300 seconds), try to refresh
      if (timeUntilExpiry > 0 && timeUntilExpiry < 300) {
        logger.info(
          `Token expires in ${timeUntilExpiry} seconds, attempting refresh...`
        );

        // Check if refresh token is available in cookies or headers
        const refreshToken =
          req.cookies?.refresh_token || req.headers["x-refresh-token"];

        if (refreshToken) {
          try {
            const newTokens = await KeycloakService.refreshToken(refreshToken);

            // Add new tokens to response headers
            res.set("X-New-Access-Token", newTokens.access_token);
            if (newTokens.refresh_token) {
              res.set("X-New-Refresh-Token", newTokens.refresh_token);
            }

            logger.info("Token refreshed successfully");
          } catch (refreshError) {
            logger.warn("Failed to refresh token:", refreshError.message);
            // Continue with original token, let the auth middleware handle expiration
          }
        }
      }
    }

    next();
  } catch (error) {
    logger.error("Error in refresh token handler:", error);
    // Continue with original flow
    next();
  }
};

module.exports = refreshTokenHandler;
