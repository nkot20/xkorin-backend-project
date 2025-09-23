const express = require("express");
const router = express.Router();
const stakeholderRouter = require("./stakeholder.routes");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

// router.use(authenticateKeycloak);
router.use("/", stakeholderRouter);

module.exports = router;
