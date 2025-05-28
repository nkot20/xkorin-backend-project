// @ts-nocheck
const express = require("express");
const router = express.Router();
const participantRouter = require("./participant.routes");

router.use("/", participantRouter);

module.exports = router;
