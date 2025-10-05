const express = require("express");
const router = express.Router();
const weightRouter = require("./imprintInstitution.routes");
const authMiddleware = require("../../../middlewares/authenticate.middleware");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

router.use(authenticateKeycloak);
router.use("/", weightRouter);

module.exports = router;
