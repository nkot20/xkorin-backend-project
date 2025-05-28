/**
 * @type {import('@stryker-mutator/api/core').StrykerOptions}
 */
// @ts-nocheck

module.exports = {
  packageManager: "npm",
  reporters: ["html", "clear-text", "progress"],
  testRunner: "jest",
  coverageAnalysis: "perTest",
  mutate: [
    "models/**/*.js",
    "services/**/*.js",
    "controllers/**/*.js",
    "!**/__tests__/**/*",
  ],
  jest: {
    projectType: "custom",
    configFile: "jest.config.js",
    enableFindRelatedTests: true,
  },
  timeoutMS: 20000,
  mutator: {
    excludedMutations: ["StringLiteral"],
  },
};
