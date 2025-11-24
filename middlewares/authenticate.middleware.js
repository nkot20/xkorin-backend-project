/**
 * Basic authentication middleware placeholder.
 * Ensures that an Authorization header with a Bearer token is present.
 * In a real environment, this should be replaced with proper authentication logic.
 */
const authenticate = (req, res, next) => {
  const authHeader =
    req.headers.authorization || req.headers.Authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authorization required" });
  }

  req.user = req.user || {};
  req.user.token = authHeader.split(" ")[1];
  return next();
};

module.exports = { authenticate };
