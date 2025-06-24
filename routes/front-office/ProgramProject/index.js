const express = require("express");
const router = express.Router();
const programprojectRoute = require("./programProject.routes");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

router.use(authenticateKeycloak);
router.use("/", programprojectRoute);

module.exports = router;
