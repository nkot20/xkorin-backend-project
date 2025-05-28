// @ts-nocheck
module.exports = {
  secret: 'supersecret',
  saltRounds: 15,
  jwtSecret: process.env.JWT_SECRET,
  confirmAccountLink: process.env.CONFIRM_ACCOUNT_LINK,
  keycloak: {
    baseUrl: process.env.KEYCLOAK_URL ? process.env.KEYCLOAK_URL.replace(/\/$/, '') : '',
    realm: process.env.KEYCLOAK_REALM,
    clientId: process.env.KEYCLOAK_CLIENT_ID,
    clientSecret: process.env.KEYCLOAK_CLIENT_SECRET,
    adminClientId: process.env.ADMIN_CLIENT_ID,       // Assurez-vous de définir ces variables dans votre .env
    adminClientSecret: process.env.ADMIN_CLIENT_SECRET
  }
};