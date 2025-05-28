// @ts-nocheck
const express = require("express");
const router = express.Router();
const activitySectorRouter = require("./activitySector.routes");

router.use("/", activitySectorRouter);

module.exports = router;
