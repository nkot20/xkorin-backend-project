module.exports = {
  secret: "supersecret",
  saltRounds: 15,
  jwtSecret: process.env.JWT_SECRET,
  confirmAccountLink: process.env.CONFIRM_ACCOUNT_LINK,
  keycloak: {
    baseUrl: process.env.KEYCLOAK_URL
      ? process.env.KEYCLOAK_URL.replace(/\/$/, "")
      : "",
    realm: process.env.KEYCLOAK_REALM,
    clientId: process.env.KEYCLOAK_CLIENT_ID,
    clientSecret: process.env.KEYCLOAK_CLIENT_SECRET,
    adminClientId: process.env.KEYCLOAK_ADMIN_CLIENT_ID, // Use dedicated admin client
    adminClientSecret: process.env.KEYCLOAK_ADMIN_CLIENT_SECRET,
  },
};
