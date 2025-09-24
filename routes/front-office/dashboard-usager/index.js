const express = require("express");
const router = express.Router();
const dashboardUsagerRoutes = require("./dashboardUsager.routes");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

router.use(authenticateKeycloak);
router.use("/", dashboardUsagerRoutes);
module.exports = {
  dashboardUsagerRoutes,
};
