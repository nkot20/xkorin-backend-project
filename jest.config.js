module.exports = {
  testEnvironment: "node",
  collectCoverage: true,
  coverageDirectory: "coverage",
  testTimeout: 10000,
  roots: ["<rootDir>"],
  testMatch: ["**/tests/**/*.test.js"],
  setupFiles: ["<rootDir>/tests/dotenv-setup.js"],
  setupFilesAfterEnv: ["<rootDir>/tests/setup.js"],
  moduleNameMapper: {
    "^mongoose$": "<rootDir>/jest.mongoose.js",
    "^../logger$": "<rootDir>/__mocks__/logger.js",
    "^../../logger$": "<rootDir>/__mocks__/logger.js",
    "^../models/Program$": "<rootDir>/__mocks__/models/Program.js",
    "^../models/CriteriaEligibility$":
      "<rootDir>/__mocks__/models/CriteriaEligibility.js",
    "^../models/CriteriaAssessment$":
      "<rootDir>/__mocks__/models/CriteriaAssessment.js",
    "^../models/Phase$": "<rootDir>/__mocks__/models/Phase.js",
    "^../models/Step$": "<rootDir>/__mocks__/models/Step.js",
    "^../models/PhaseProgram$": "<rootDir>/__mocks__/models/PhaseProgram.js",
    "^../models/Exam$": "<rootDir>/__mocks__/models/Exam.js",
    "^../models/Project$": "<rootDir>/__mocks__/models/Project.js",
    "^../models/Person$": "<rootDir>/__mocks__/models/Person.js",
    "^../repositories/ExamRepository$":
      "<rootDir>/__mocks__/repositories/ExamRepository.js",
    "^../../repositories/ExamRepository$":
      "<rootDir>/__mocks__/repositories/ExamRepository.js",
  },
  clearMocks: true,
  resetMocks: true,
  transformIgnorePatterns: ["/node_modules/(?!chai)/"],
  automock: false,
  unmockedModulePathPatterns: ["node_modules"],
  forceExit: true,
  detectOpenHandles: true,
};
