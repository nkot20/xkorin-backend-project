// @ts-nocheck
const express = require("express");
const router = express.Router();
const programprojectRoute = require("./programProject.routes");

router.use("/", programprojectRoute);

module.exports = router;
