// @ts-nocheck
const express = require("express");
const router = express.Router();
const needRangeRouter = require("./needrange.routes");

router.use("/", needRangeRouter);

module.exports = router;
