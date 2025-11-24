const express = require("express");
const router = express.Router();
const contactFormRouter = require("./contactForm.routes");

router.use("/", contactFormRouter);

module.exports = router;
