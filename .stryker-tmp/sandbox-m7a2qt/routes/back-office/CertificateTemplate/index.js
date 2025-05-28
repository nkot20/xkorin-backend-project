// @ts-nocheck
const express = require("express");
const router = express.Router();
const certificateTemplateRoutes = require("./certificateTemplate.routes");

router.use("/", certificateTemplateRoutes);

module.exports = router;
