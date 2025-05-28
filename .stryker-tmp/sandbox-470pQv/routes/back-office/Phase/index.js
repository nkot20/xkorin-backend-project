// @ts-nocheck
const express = require("express");
const router = express.Router();
const phaseRouter = require("./phase.routes");

router.use("/", phaseRouter);

module.exports = router;
