const express = require("express");
const router = express.Router();
const programSetupRouter = require("./program-setup.routes");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

router.use(authenticateKeycloak);
router.use("/", programSetupRouter);

module.exports = router;
