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
    "!**/node_modules/**",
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
  timeoutMS: 30000,
  timeoutFactor: 4,
  mutator: {
    excludedMutations: ["StringLiteral"],
  },
  thresholds: {
    high: 80,
    low: 60,
    break: null,
  },
};
