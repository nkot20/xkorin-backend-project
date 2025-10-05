const express = require("express");
const router = express.Router();
const programRouter = require("./program.routes");
const authMiddleware = require("../../../middlewares/authenticate.middleware");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

router.use(authenticateKeycloak);
router.use("/", programRouter);

module.exports = router;
