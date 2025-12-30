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
    "^../../models/Exam$": "<rootDir>/__mocks__/models/Exam.js",
    "^../models/Project$": "<rootDir>/__mocks__/models/Project.js",
    "^../models/Person$": "<rootDir>/__mocks__/models/Person.js",
    "^mongodb-memory-server$": "<rootDir>/__mocks__/mongodb-memory-server.js",
    "^../repositories/ExamRepository$":
      "<rootDir>/__mocks__/repositories/ExamRepository.js",
    "^../../repositories/ExamRepository$":
      "<rootDir>/__mocks__/repositories/ExamRepository.js",
    "^../repositories/ProgramProjectRepository$":
      "<rootDir>/__mocks__/repositories/ProgramProjectRepository.js",
    "^../../repositories/ProgramProjectRepository$":
      "<rootDir>/__mocks__/repositories/ProgramProjectRepository.js",
    "^../services/ProgramService$":
      "<rootDir>/__mocks__/services/ProgramService.js",
    "^../../services/ProgramService$":
      "<rootDir>/__mocks__/services/ProgramService.js",
    "^../services/ProjectService$":
      "<rootDir>/__mocks__/services/ProjectService.js",
    "^../../services/ProjectService$":
      "<rootDir>/__mocks__/services/ProjectService.js",
    "^../services/ExamService$": "<rootDir>/__mocks__/services/ExamService.js",
    "^../../services/ExamService$":
      "<rootDir>/__mocks__/services/ExamService.js",
    "^../repositories/ProjectRepository$":
      "<rootDir>/__mocks__/repositories/ProjectRepository.js",
    "^../../repositories/ProjectRepository$":
      "<rootDir>/__mocks__/repositories/ProjectRepository.js",
    "^../repositories/UsagerRepository$":
      "<rootDir>/__mocks__/repositories/UsagerRepository.js",
    "^../../repositories/UsagerRepository$":
      "<rootDir>/__mocks__/repositories/UsagerRepository.js",
    "^../models/ProgramProject$":
      "<rootDir>/__mocks__/models/ProgramProject.js",
    "^../../models/ProgramProject$":
      "<rootDir>/__mocks__/models/ProgramProject.js",
  },
  clearMocks: true,
  resetMocks: true,
  transformIgnorePatterns: ["/node_modules/(?!chai)/"],
  automock: false,
  unmockedModulePathPatterns: ["node_modules"],
  forceExit: true,
  detectOpenHandles: true,
};
