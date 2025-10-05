const express = require("express");
const router = express.Router();
const answerRouter = require("./answer.routes");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

// router.use(authenticateKeycloak);
router.use("/", answerRouter);

module.exports = router;
