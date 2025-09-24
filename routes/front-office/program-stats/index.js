const express = require("express");
const router = express.Router();
const programStatsRouter = require("./program-stats.routes");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

router.use(authenticateKeycloak);
router.use("/", programStatsRouter);

module.exports = router;
