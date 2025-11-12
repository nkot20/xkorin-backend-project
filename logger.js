const winston = require('winston');
const { createLogger, format, transports } = winston;
const { combine, timestamp, printf, colorize } = format;
const { join } = require('path');
const { existsSync, mkdirSync } = require('fs');
require('winston-daily-rotate-file');

// Path to the logs directory at the project root
const logDir = join(process.cwd(), 'logs');

// Ensure the main logs directory exists
if (!existsSync(logDir)) {
  mkdirSync(logDir);
}

// Ensure subdirectories exist
['error', 'warn', 'info', 'debug'].forEach((level) => {
  const subDir = join(logDir, level);
  if (!existsSync(subDir)) {
    mkdirSync(subDir);
  }
});

// Custom format for logs
const logFormat = printf(({ level, message, timestamp }) => {
  return `${timestamp} [${level.toUpperCase()}]: ${message}`;
});

// Configure transports for each log level
const logger = createLogger({
  // Allow overriding the logger level via env (useful for tests); default to debug to capture all levels
  level: process.env.LOG_LEVEL || 'debug',
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    logFormat
  ),
  transports: [
    new transports.DailyRotateFile({
      level: 'error',
      dirname: join(logDir, 'error'), // Directory for error logs
      filename: '%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d'
    }),
    new transports.DailyRotateFile({
      level: 'warn',
      dirname: join(logDir, 'warn'), // Directory for warning logs
      filename: '%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d'
    }),
    new transports.DailyRotateFile({
      level: 'info',
      dirname: join(logDir, 'info'), // Directory for info logs
      filename: '%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d'
    }),
    new transports.DailyRotateFile({
      level: 'debug',
      dirname: join(logDir, 'debug'), // Directory for debug logs
      filename: '%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d'
    }),
    // Add console transport for development
    new transports.Console({
      format: combine(
        colorize(),
        logFormat
      )
    })
  ]
});

module.exports = logger;
