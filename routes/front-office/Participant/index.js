const express = require("express");
const router = express.Router();
const participantRouter = require("./participant.routes");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

router.use(authenticateKeycloak);
router.use("/", participantRouter);

module.exports = router;
