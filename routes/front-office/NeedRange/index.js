const express = require("express");
const router = express.Router();
const needRangeRouter = require("./needrange.routes");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

router.use(authenticateKeycloak);
router.use("/", needRangeRouter);

module.exports = router;
