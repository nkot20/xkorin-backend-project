module.exports = {
    testEnvironment: 'node',
    setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
    testMatch: ["**/tests/**/*.test.js"],
    moduleNameMapper: {
        '^puppeteer$': '<rootDir>/mocks/puppeteer.js',
      },
};
