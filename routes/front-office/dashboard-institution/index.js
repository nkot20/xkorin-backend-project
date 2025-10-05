const express = require("express");
const router = express.Router();
const dashboardInstitutionRouter = require("./dashboardInstitution.routes");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

router.use(authenticateKeycloak);
router.use("/", dashboardInstitutionRouter);

module.exports = router;
