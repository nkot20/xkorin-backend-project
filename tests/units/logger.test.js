const logger = require('../../logger'); // Importer la configuration Winston
const { join } = require('path');
const { existsSync, readFileSync } = require('fs');
const { ensureDirSync } = require('fs-extra');

// Chemin vers le dossier de logs
const baseLogDir = join(process.cwd(), '/logs');

// Fonction pour attendre que le fichier soit créé
const waitForFile = (filePath, timeout = 10000) => {
  const interval = 100; // Vérifie toutes les 100ms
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

  // Assurer l'existence des répertoires avant les tests
  beforeAll(() => {
    ['error', 'warn', 'info', 'debug'].forEach((dir) => {
      const fullPath = join(baseLogDir, dir);
      ensureDirSync(fullPath); // Crée les répertoires si nécessaire
    });
  });

  test(
    'Should capture runtime errors and exceptions in the error log',
    async () => {
      const errorMessage = 'Runtime error occurred';

      // Logger une erreur
      logger.error(errorMessage);

      // Attendre que le fichier soit écrit
      await waitForFile(errorLogFile);

      // Vérifier que le fichier est créé
      expect(existsSync(errorLogFile)).toBe(true);

      // Vérifier que le message d'erreur est loggé
      const logContent = readFileSync(errorLogFile, 'utf-8');
      expect(logContent.includes(errorMessage)).toBe(true);
    },
    15000 // Augmenté à 15 secondes
  );

  test(
    'Should record potentially harmful situations in the alert log',
    async () => {
      const alertMessage = 'Potentially harmful situation detected';

      // Logger une alerte
      logger.warn(alertMessage);

      // Attendre que le fichier soit écrit
      await waitForFile(alertLogFile);

      // Vérifier que le fichier est créé
      expect(existsSync(alertLogFile)).toBe(true);

      // Vérifier que le message d'alerte est loggé
      const logContent = readFileSync(alertLogFile, 'utf-8');
      expect(logContent.includes(alertMessage)).toBe(true);
    },
    15000 // Augmenté à 15 secondes
  );

  test(
    'Should log general application operations in the info log',
    async () => {
      const infoMessage = 'User logged in successfully';

      // Logger une information
      logger.info(infoMessage);

      // Attendre que le fichier soit écrit
      await waitForFile(infoLogFile);

      // Vérifier que le fichier est créé
      expect(existsSync(infoLogFile)).toBe(true);

      // Vérifier que le message d'information est loggé
      const logContent = readFileSync(infoLogFile, 'utf-8');
      expect(logContent.includes(infoMessage)).toBe(true);
    },
    15000 // Augmenté à 15 secondes
  );

  test(
    'Should log detailed information in the debug log',
    async () => {
      const debugMessage = 'Debugging request parameters: { userId: 123 }';

      // Logger un message de debug
      logger.debug(debugMessage);

      // Attendre que le fichier soit écrit
      await waitForFile(debugLogFile);

      // Vérifier que le fichier est créé
      expect(existsSync(debugLogFile)).toBe(true);

      // Vérifier que le message de debug est loggé
      const logContent = readFileSync(debugLogFile, 'utf-8');
      expect(logContent.includes(debugMessage)).toBe(true);
    },
    15000 // Augmenté à 15 secondes
  );

  test(
    'Should not mix log levels between files',
    async () => {
      const errorMessage = 'Critical runtime error';
      const alertMessage = 'Non-critical issue detected';
      const infoMessage = 'System operational';
      const debugMessage = 'Step-by-step debugging information';

      // Logger des messages pour chaque niveau
      logger.error(errorMessage);
      logger.warn(alertMessage);
      logger.info(infoMessage);
      logger.debug(debugMessage);

      // Attendre que les fichiers soient écrits
      await Promise.all([
        waitForFile(errorLogFile),
        waitForFile(alertLogFile),
        waitForFile(infoLogFile),
        waitForFile(debugLogFile),
      ]);

      // Vérifier que chaque fichier contient uniquement les messages du niveau correspondant
      const errorContent = readFileSync(errorLogFile, 'utf-8');
      const alertContent = readFileSync(alertLogFile, 'utf-8');
      const infoContent = readFileSync(infoLogFile, 'utf-8');
      const debugContent = readFileSync(debugLogFile, 'utf-8');

      expect(errorContent.includes(errorMessage)).toBe(true);
      expect(alertContent.includes(alertMessage)).toBe(true);
      expect(infoContent.includes(infoMessage)).toBe(true);
      expect(debugContent.includes(debugMessage)).toBe(true);

      // Vérifier qu'il n'y a pas de mélange entre les fichiers
      expect(errorContent.includes(alertMessage)).toBe(false);
      expect(alertContent.includes(infoMessage)).toBe(false);
      expect(infoContent.includes(debugMessage)).toBe(false);
    },
    15000 // Augmenté à 15 secondes
  );
});
