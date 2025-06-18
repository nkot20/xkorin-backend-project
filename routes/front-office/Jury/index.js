const express = require("express");
const router = express.Router();
const juryRoutes = require("./jury.routes");
const criteriaAssessmentRoutes = require("./criteriaAssessment.routes");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

// Apply authentication middleware to all jury routes
router.use(authenticateKeycloak);

// Mount jury routes
router.use("/", juryRoutes);

// Mount criteria assessment routes (for jury president)
router.use("/", criteriaAssessmentRoutes);

module.exports = router;
