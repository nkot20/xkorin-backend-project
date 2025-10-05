const express = require("express");
const router = express.Router();
const projectRouter = require("./project.routes");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

router.use(authenticateKeycloak);
router.use("/", projectRouter);

module.exports = router;
