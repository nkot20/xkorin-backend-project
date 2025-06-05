const express = require("express");
const router = express.Router();
const juryRoutes = require("./jury.routes");

// Mount jury routes
router.use("/", juryRoutes);

module.exports = router;
