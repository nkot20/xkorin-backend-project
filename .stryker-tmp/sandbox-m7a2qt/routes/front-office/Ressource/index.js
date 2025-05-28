// @ts-nocheck
const express = require("express");
const router = express.Router();
const resourceRouter = require("./resource.routes");

router.use("/", resourceRouter);

module.exports = router;
