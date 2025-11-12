/**
 * @type {import('@stryker-mutator/api/core').StrykerOptions}
 */
module.exports = {
  packageManager: "npm",
  reporters: ["html", "clear-text", "progress"],
  testRunner: "jest",
  coverageAnalysis: "perTest",
  mutate: [
    "services/**/*.js",
    "controllers/**/*.js",
    "!**/__tests__/**/*",
    "!**/tests/**/*",
    "!**/node_modules/**",
    "!**/*-temp.js",
    "!**/*.html",
    "!**/templates/**/*",
    "!**/Certificat/**/*",
    "!**/models/**/*",
  ],
  jest: {
    projectType: "custom",
    configFile: "jest.config.js",
    enableFindRelatedTests: true,
    config: {
      testEnvironment: "node",
      preset: "@shelf/jest-mongodb",
    },
  },
  timeoutMS: 600000,
  timeoutFactor: 8,
  disableTypeChecks: false,
  mutator: {
    excludedMutations: ["StringLiteral"],
  },
  thresholds: {
    high: 80,
    low: 60,
    break: null,
  },
};
