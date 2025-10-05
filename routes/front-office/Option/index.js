const express = require("express");
const router = express.Router();
const optionRouter = require("./option.routes");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

// router.use(authenticateKeycloak);

router.use("/", optionRouter);

module.exports = router;
