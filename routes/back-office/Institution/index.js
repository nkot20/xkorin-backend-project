const express = require("express");
const router = express.Router();
const institutionRouter = require("./institution.routes");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

router.use(authenticateKeycloak);
router.use("/", institutionRouter);

module.exports = router;
