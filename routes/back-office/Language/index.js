const express = require("express");
const router = express.Router();
const languageRouter = require("./language.routes");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

router.use(authenticateKeycloak);
router.use("/", languageRouter);

module.exports = router;
