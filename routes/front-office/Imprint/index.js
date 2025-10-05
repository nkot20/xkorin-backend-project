const express = require("express");
const router = express.Router();
const imprintRouter = require("./imprint.routes");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

// router.use(authenticateKeycloak);
router.use("/", imprintRouter);

module.exports = router;
