const express = require("express");
const router = express.Router();
const programProjectStepRoutes = require("./programProjectStep.routes");

router.use("/", programProjectStepRoutes);

module.exports = router;
