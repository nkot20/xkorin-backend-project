const express = require("express");
const router = express.Router();
const programSetupNewRouter = require("./program-setup-new.routes");

router.use("/", programSetupNewRouter);


module.exports = router;
