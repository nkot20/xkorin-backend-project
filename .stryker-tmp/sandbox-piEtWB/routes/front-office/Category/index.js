// @ts-nocheck
const express = require("express");
const router = express.Router();
const categoryRouter = require("./category.routes");
const authMiddleware = require("../../../middlewares/authenticate.middleware");

router.use("/", categoryRouter);
module.exports = router;
