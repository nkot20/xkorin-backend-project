const express = require("express");
const phaseTimingRoutes = require("./phase-timing.routes");

const router = express.Router();

router.use("/", phaseTimingRoutes);

module.exports = router;
