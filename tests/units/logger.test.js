const logger = require('../../logger'); // Import Winston configuration
const { join } = require('path');
const { existsSync, readFileSync } = require('fs');
const { ensureDirSync } = require('fs-extra');

// Path to the logs folder
const baseLogDir = join(process.cwd(), '/logs');

// Function to wait for a file to be created
const waitForFile = (filePath, timeout = 10000) => {
  const interval = 100; // Check every 100ms
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    const check = () => {
      if (existsSync(filePath)) {
        return resolve();
      }
      if (Date.now() - startTime > timeout) {
        return reject(new Error(`File ${filePath} not created within timeout`));
      }
      setTimeout(check, interval);
    };
    check();
  });
};

describe('Winston Logger Tests with Defined Log Principles', () => {
  const testDate = new Date().toISOString().slice(0, 10); // Format YYYY-MM-DD
  const errorLogFile = join(baseLogDir, `/error/${testDate}.log`);
  const alertLogFile = join(baseLogDir, `/warn/${testDate}.log`);
  const infoLogFile = join(baseLogDir, `/info/${testDate}.log`);
  const debugLogFile = join(baseLogDir, `/debug/${testDate}.log`);

  // Ensure directories exist before running tests
  beforeAll(() => {
    ['error', 'warn', 'info', 'debug'].forEach((dir) => {
      const fullPath = join(baseLogDir, dir);
      ensureDirSync(fullPath); // Create directories if necessary
    });
  });

  test(
    'Should capture runtime errors and exceptions in the error log',
    async () => {
      const errorMessage = 'Runtime error occurred';

      // Log an error
      logger.error(errorMessage);

      // Wait for the file to be written
      await waitForFile(errorLogFile);

      // Verify the file is created
      expect(existsSync(errorLogFile)).toBe(true);

      // Verify the error message is logged
      const logContent = readFileSync(errorLogFile, 'utf-8');
      expect(logContent.includes(errorMessage)).toBe(true);
    },
    15000 // Increased to 15 seconds
  );

  test(
    'Should record potentially harmful situations in the alert log',
    async () => {
      const alertMessage = 'Potentially harmful situation detected';

      // Log an alert
      logger.warn(alertMessage);

      // Wait for the file to be written
      await waitForFile(alertLogFile);

      // Verify the file is created
      expect(existsSync(alertLogFile)).toBe(true);

      // Verify the alert message is logged
      const logContent = readFileSync(alertLogFile, 'utf-8');
      expect(logContent.includes(alertMessage)).toBe(true);
    },
    15000 // Increased to 15 seconds
  );

  test(
    'Should log general application operations in the info log',
    async () => {
      const infoMessage = 'User logged in successfully';

      // Log an informational message
      logger.info(infoMessage);

      // Wait for the file to be written
      await waitForFile(infoLogFile);

      // Verify the file is created
      expect(existsSync(infoLogFile)).toBe(true);

      // Verify the informational message is logged
      const logContent = readFileSync(infoLogFile, 'utf-8');
      expect(logContent.includes(infoMessage)).toBe(true);
    },
    15000 // Increased to 15 seconds
  );

  test(
    'Should log detailed information in the debug log',
    async () => {
      const debugMessage = 'Debugging request parameters: { userId: 123 }';

      // Log a debug message
      logger.debug(debugMessage);

      // Wait for the file to be written
      await waitForFile(debugLogFile);

      // Verify the file is created
      expect(existsSync(debugLogFile)).toBe(true);

      // Verify the debug message is logged
      const logContent = readFileSync(debugLogFile, 'utf-8');
      expect(logContent.includes(debugMessage)).toBe(true);
    },
    15000 // Increased to 15 seconds
  );

  test(
    'Should not mix log levels between files',
    async () => {
      const errorMessage = 'Critical runtime error';
      const alertMessage = 'Non-critical issue detected';
      const infoMessage = 'System operational';
      const debugMessage = 'Step-by-step debugging information';

      // Log messages for each level
      logger.error(errorMessage);
      logger.warn(alertMessage);
      logger.info(infoMessage);
      logger.debug(debugMessage);

      // Wait for all files to be written
      await Promise.all([
        waitForFile(errorLogFile),
        waitForFile(alertLogFile),
        waitForFile(infoLogFile),
        waitForFile(debugLogFile),
      ]);

      // Verify each file contains only its corresponding log messages
      const errorContent = readFileSync(errorLogFile, 'utf-8');
      const alertContent = readFileSync(alertLogFile, 'utf-8');
      const infoContent = readFileSync(infoLogFile, 'utf-8');
      const debugContent = readFileSync(debugLogFile, 'utf-8');

      expect(errorContent.includes(errorMessage)).toBe(true);
      expect(alertContent.includes(alertMessage)).toBe(true);
      expect(infoContent.includes(infoMessage)).toBe(true);
      expect(debugContent.includes(debugMessage)).toBe(true);

      // Ensure there is no cross-contamination between log files
      expect(errorContent.includes(alertMessage)).toBe(false);
      expect(alertContent.includes(infoMessage)).toBe(false);
      expect(infoContent.includes(debugMessage)).toBe(false);
    },
    15000 // Increased to 15 seconds
  );
});
