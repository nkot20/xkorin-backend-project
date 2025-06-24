const express = require("express");
const router = express.Router();
const phaseRouter = require("./phase.routes");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

router.use(authenticateKeycloak);
router.use("/", phaseRouter);

module.exports = router;
