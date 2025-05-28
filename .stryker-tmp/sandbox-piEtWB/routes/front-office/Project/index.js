// @ts-nocheck
const express = require("express");
const router = express.Router();
const projectRouter = require("./project.routes");

router.use("/", projectRouter);

module.exports = router;
