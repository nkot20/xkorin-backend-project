const express = require("express");
const currencyRoutes = require("./currency.routes");

const router = express.Router();

router.use("/", currencyRoutes);

module.exports = router;
