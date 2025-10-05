const express = require("express");
const router = express.Router();

// Import organization routes
const organizationRoutes = require("./organization.routes");

// Use organization routes
router.use("/", organizationRoutes);

module.exports = router;
