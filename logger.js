const winston = require('winston');
const { createLogger, format, transports } = winston;
const { combine, timestamp, printf } = format;
const { join } = require('path');
const { existsSync, mkdirSync } = require('fs');
require('winston-daily-rotate-file');

// Path to the logs directory
const logDir = join(__dirname, '/logs');

// Check if the logs directory exists, create it if it doesn't
if (!existsSync(logDir)) {
  mkdirSync(logDir);
}

// Custom format for logs
const logFormat = printf(({ level, message, timestamp }) => {
  return `${timestamp} [${level.toUpperCase()}]: ${message}`;
});

// Configure transports for each log level
const logger = createLogger({
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    logFormat
  ),
  transports: [
    new transports.DailyRotateFile({
      level: 'error',
      dirname: join(logDir, '/error'), // Directory for error logs
      filename: '%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d'
    }),
    new transports.DailyRotateFile({
      level: 'warn',
      dirname: join(logDir, '/warn'), // Directory for warning logs
      filename: '%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d'
    }),
    new transports.DailyRotateFile({
      level: 'info',
      dirname: join(logDir, '/info'), // Directory for info logs
      filename: '%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d'
    }),
    new transports.DailyRotateFile({
      level: 'debug',
      dirname: join(logDir, '/debug'), // Directory for debug logs
      filename: '%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d'
    }),
    // Add console transport for development
    new transports.Console({
      format: format.combine(
        format.colorize(),
        logFormat
      )
    })
  ]
});

module.exports = logger;
