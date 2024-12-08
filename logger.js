// require('dotenv').config();
// const fs = require('fs');
// const path = require('path');

// const winston = require('winston');
// const { LogtailTransport } = require('@logtail/winston');
// const { Logtail } = require('@logtail/node');

// require('winston-daily-rotate-file');

// const logtail = new Logtail(process.env.LOG_KEY);

// // Create a 'logs' directory if it doesn't exist
// const logDirectory = path.join(__dirname, 'logs');
// if (!fs.existsSync(logDirectory)) {
//   fs.mkdirSync(logDirectory);
// }

// // Winston transport for daily rotating log files
// const dailyRotateFileTransport = new winston.transports.DailyRotateFile({
//   filename: path.join(logDirectory, 'combined-%DATE%.log'),
//   datePattern: 'YYYY-MM-DD',
//   zippedArchive: true,
//   maxSize: '20m',
//   maxFiles: '213;" "4d', // Keep logs for the last 213;" "4 days
// });

// const logger = winston.createLogger({
//   level: process.env.LOG_LEVEL || 'info',
//   format: winston.format.combine(
//       winston.format.timestamp(),
//       winston.format.json()
//   ),
//   defaultMeta: { service: 'xkorin_log_system' },
//   transports: [
//     new winston.transports.Console(),
//     new LogtailTransport(logtail),
//     new winston.transports.File({ filename: 'error.log', level: 'error' }),
//     dailyRotateFileTransport,
//   ],
// });

// module.exports = logger;
const winston = require('winston');
const { createLogger, format, transports } = winston;
const { combine, timestamp, printf } = format;
const { join } = require('path');
const { existsSync, mkdirSync } = require('fs');
require('winston-daily-rotate-file');

// Chemin du répertoire des logs
const logDir = join(__dirname, '/logs');

// Vérifier si le répertoire de logs existe, sinon le créer
if (!existsSync(logDir)) {
  mkdirSync(logDir);
}

// Format personnalisé pour les logs
const logFormat = printf(({ level, message, timestamp }) => {
  return `${timestamp} [${level.toUpperCase()}]: ${message}`;
});

// Configurer les transports pour chaque niveau de log
const logger = createLogger({
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    logFormat
  ),
  transports: [
    new transports.DailyRotateFile({
      level: 'error',
      dirname: join(logDir, '/error'), // Répertoire pour les erreurs
      filename: '%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d'
    }),
    new transports.DailyRotateFile({
      level: 'warn',
      dirname: join(logDir, '/warn'), // Répertoire pour les avertissements
      filename: '%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d'
    }),
    new transports.DailyRotateFile({
      level: 'info',
      dirname: join(logDir, '/info'), // Répertoire pour les informations
      filename: '%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d'
    }),
    new transports.DailyRotateFile({
      level: 'debug',
      dirname: join(logDir, '/debug'), // Répertoire pour le debug
      filename: '%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d'
    }),
    // Ajouter la console pour le développement
    new transports.Console({
      format: format.combine(
        format.colorize(),
        logFormat
      )
    })
  ]
});

module.exports = logger;
