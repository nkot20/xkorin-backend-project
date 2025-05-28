// @ts-nocheck
const express = require("express");
const router = express.Router();
const stepRouter = require("./step.routes");

router.use("/", stepRouter);

module.exports = router;
