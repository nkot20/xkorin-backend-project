// @ts-nocheck
const express = require("express");
const router = express.Router();
const programSetupRouter = require("./program-setup.routes");

router.use("/", programSetupRouter);

module.exports = router;
