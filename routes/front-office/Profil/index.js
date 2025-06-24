const express = require("express");
const router = express.Router();
const profilRouter = require("./profil.routes");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

router.use(authenticateKeycloak);
router.use("/", profilRouter);

module.exports = router;
