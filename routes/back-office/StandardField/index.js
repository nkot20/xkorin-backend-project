const express = require("express");
const router = express.Router();

// Import standard field routes
const standardFieldRoutes = require("./standardField.routes");

// Use standard field routes
router.use("/", standardFieldRoutes);

module.exports = router;
