const createError = require("http-errors");
const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const passport = require("passport");
const expressWaf = require("express-waf");
const statusMonitor = require("express-status-monitor");

const bodyParser = require("body-parser");
const mongoose = require("mongoose");
require("dotenv").config();
const util = require("util");
const cors = require("cors");
const os = require("os");
const cron = require("node-cron");
const formData = require("express-form-data");
const mongoClient = require("./ClientMongo/MongoClientTransaction");
const indexRouter = require("./routes/");
const programStatusJob = require("./jobs/programStatusJob");
const morgan = require("morgan");
const expressWinston = require("express-winston");
const session = require("express-session");
const Keycloak = require("keycloak-connect");
const errorHandler = require("./middlewares/errorHandler");
const winston = require("winston");
const DailyRotateFile = require("winston-daily-rotate-file");
const fs = require("fs");
const Eureka = require("eureka-js-client").Eureka;
const languageMiddleware = require("./middlewares/languageMiddleware");
const config = require("./config/config");
const logger = require("./logger");

// Initialize memory management and GC optimization
// const memoryManager = require("./utils/memoryManager");
// const gcOptimizer = require("./utils/gcOptimizer");

// Debugging mongoose queries
mongoose.set("debug", true);

const app = express();
logger.info("🚀 Starting XKorin Backend Application...");

// Configure express-status-monitor
app.use(statusMonitor({
  title: 'XKorin Backend Status',
  path: '/status',
  websocket: true, // Enable websocket explicitly
  iframe: true,    // Enable iframe mode as fallback
  spans: [{
    interval: 1,     // Every second
    retention: 60    // Keep 60 datapoints (60 seconds)
  }, {
    interval: 5,     // Every 5 seconds
    retention: 60    // Keep 60 datapoints (5 minutes)
  }, {
    interval: 15,    // Every 15 seconds
    retention: 60    // Keep 60 datapoints (15 minutes)
  }],
  chartVisibility: {
    cpu: true,
    mem: true,
    load: true,
    heap: true,
    responseTime: true,
    rps: true,
    statusCodes: true
  },
  ignoreStartsWith: '/health'
}));
logger.info("✅ Express Status Monitor configured at /status");

app.use(
  cors({
    origin: process.env.FRONTEND_URLS
      ? process.env.FRONTEND_URLS.split(",")
      : ["http://localhost:4200"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  })
);
logger.info("✅ CORS configured with credentials support");

const options = {
  uploadDir: os.tmpdir(),
  autoClean: true,
};

// View engine setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ limit: "150mb", extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));
app.use(bodyParser.urlencoded({ limit: "150mb", extended: true }));
app.use(bodyParser.json());
app.use(morgan("combined"));

const memoryStore = new session.MemoryStore();
app.use(
  session({
    secret: process.env.SESSION_SECRET || "random_secret",
    resave: false,
    saveUninitialized: true,
    store: memoryStore,
  })
);

// Initialize Keycloak
logger.info("🔐 Initializing Keycloak...");
const keycloak = new Keycloak(
  { store: memoryStore },
  {
    realm: config.keycloak.realm,
    "auth-server-url": `${config.keycloak.baseUrl}/auth`,
    "ssl-required": "external",
    resource: config.keycloak.clientId,
    credentials: {
      secret: config.keycloak.clientSecret,
    },
    "confidential-port": 0,
  }
);

// Middleware Keycloak
app.use(keycloak.middleware());
console.log("✅ Keycloak configured");

// Configure HTTP request logger
const logDirectory = path.join(__dirname, "logs");
if (!fs.existsSync(logDirectory)) {
  fs.mkdirSync(logDirectory);
}

app.use(
  expressWinston.logger({
    transports: [
      new winston.transports.Console(),
      new DailyRotateFile({
        filename: path.join(logDirectory, "request-%DATE%.log"),
        datePattern: "YYYY-MM-DD",
        zippedArchive: true,
        maxSize: "20m",
        maxFiles: "14d",
      }),
    ],
    format: winston.format.combine(
      winston.format.json(),
      winston.format.timestamp()
    ),
    meta: true,
    msg: "HTTP {{req.method}} {{req.url}}",
    expressFormat: true,
    colorize: false,
  })
);

app.use(passport.initialize());

// Security headers middleware
app.use((_, res, next) => {
  // Content Security Policy
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:;"
  );

  // Anti-XSS headers
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

  next();
});

// Web Application Firewall
const emudb = new expressWaf.EmulatedDB();

const waffConfig = {
  mode: "blocking",
  ruleSets: {
    owasp: true,
    custom: [
      {
        id: "1001",
        message: 'Custom rule: Block requests with User-Agent "BadBot"',
        regex: /BadBot/i,
        target: "headers",
        action: "block",
      },
      // Add more custom rules as needed
    ],
  },
  blocker: {
    db: emudb,
    blockTime: 1000,
  },
  log: true,
};

const waf = new expressWaf.ExpressWaf(waffConfig);
app.use(waf.check);

app.use(languageMiddleware);
app.use("/assets", express.static("assets"));
app.use("/public", express.static(path.join(__dirname, "public")));

app.use("/xkorin/api/v1", indexRouter);

const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./docs/swagger");
app.use(
    "/xkorin/api/v1/docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, { explorer: true })
);

// Health check endpoint
app.get('/xkorin/api/v1/status', (req, res) => {
  res.json({ ok: true, message: 'Backend running' });
});

// Catch 404 and forward to error handler
app.use(errorHandler);

mongoose.set("strictQuery", true);

// MongoDB connection with error handling
mongoose
  .connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    logger.info("✅ Connected to MongoDB successfully");
  })
  .catch((error) => {
    logger.error("❌ MongoDB connection error:", error.message);
    logger.error("Please check your MONGODB_URI in .env file");
    process.exit(1);
  });

// Error handler
app.use((err, req, res, next) => {
  res.locals.message = err.message;
  res.locals.error = req.app.get("env") === "development" ? err : {};
  res.status(err.status || 500);
  res.render("error");
});

logger.info("✅ Application configuration completed");

// test
module.exports = app;
