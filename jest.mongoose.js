const path = require("path");
const Module = require("module");

const shouldUseRealMongoose =
  process.env.JEST_USE_REAL_MONGOOSE === "true";

if (shouldUseRealMongoose) {
  // Create a new require function that bypasses Jest's module mapping
  const createRequire = Module.createRequire || Module.createRequireFromPath;
  const requireFromRoot = createRequire(path.join(__dirname, "package.json"));
  module.exports = requireFromRoot("mongoose");
} else {
  module.exports = require(path.join(__dirname, "__mocks__", "mongoose.js"));
}
