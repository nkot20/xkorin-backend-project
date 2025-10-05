const { MongoClient } = require("mongodb");
// const memoryManager = require("../utils/memoryManager");
const logger = require("../logger");

class MongoClientTransaction {
  constructor() {
    this.client = new MongoClient(process.env.MONGODB_URI, {
      monitorCommands: true,
      maxPoolSize: 10,
      minPoolSize: 2,
      maxIdleTimeMS: 30000,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    this.isConnected = false;

    // memoryManager.registerConnectionPool(this.client);

    // Manage connection events
    this.setupConnectionEventHandlers();
  }

  setupConnectionEventHandlers() {
    this.client.on("close", () => {
      this.isConnected = false;
      logger.info("🔌 Connexion MongoDB fermée");
    });

    this.client.on("error", (error) => {
      logger.error("❌ Erreur MongoDB:", error);
    });

    this.client.on("connectionPoolClosed", () => {
      logger.info("🏊 Pool de connexions MongoDB fermé");
    });
  }

  async connect() {
    try {
      if (!this.isConnected) {
        await this.client.connect();
        this.isConnected = true;
        logger.info("✅ Connexion réussie à la base de données MongoDB");
      }
    } catch (error) {
      logger.error(
        "❌ Erreur de connexion à la base de données MongoDB :",
        error
      );
      throw error;
    }
  }

  async disconnect() {
    try {
      if (this.isConnected) {
        await this.client.close();
        this.isConnected = false;
        logger.info("🔌 Déconnexion de MongoDB réussie");
      }
    } catch (error) {
      logger.error("❌ Erreur lors de la déconnexion MongoDB:", error);
      throw error;
    }
  }

  getClient() {
    return this.client;
  }

  isClientConnected() {
    return this.isConnected;
  }
}

const mongoClientTransaction = new MongoClientTransaction();

// Graceful shutdown
process.on("SIGTERM", async () => {
  await mongoClientTransaction.disconnect();
});

process.on("SIGINT", async () => {
  await mongoClientTransaction.disconnect();
});

module.exports = mongoClientTransaction;
