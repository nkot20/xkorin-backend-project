const express = require("express");
const router = express.Router();
const programSetupRouter = require("./program-setup.routes");
const criteriaHelperRouter = require("./criteria-helper.routes");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

router.use(authenticateKeycloak);
router.use("/", programSetupRouter);
router.use("/criteria-helper", criteriaHelperRouter);

module.exports = router;
