// const logger = require("../logger");
// const os = require("os");

// /**
//  * Gestionnaire de mémoire pour l'application Node.js
//  * Surveille les fuites mémoire et optimise le garbage collection
//  */
// class MemoryManager {
//   constructor() {
//     this.intervals = new Set();
//     this.timeouts = new Set();
//     this.eventListeners = new Map();
//     this.connectionPools = new Set();
//     this.caches = new Set();
//     this.isShuttingDown = false;

//     // Statistiques de mémoire
//     this.memoryStats = {
//       initialUsage: process.memoryUsage(),
//       peakUsage: process.memoryUsage(),
//       gcCount: 0,
//       lastGcTime: Date.now(),
//     };

//     // Configuration des seuils d'alerte
//     this.thresholds = {
//       warningPercent: 70, // 70% de la mémoire utilisée
//       criticalPercent: 85, // 85% de la mémoire utilisée
//       maxHeapSize: this.getMaxHeapSize(),
//     };

//     this.initializeMonitoring();
//     this.setupGracefulShutdown();
//   }

//   /**
//    * Obtenir la taille maximale du heap
//    */
//   getMaxHeapSize() {
//     const totalMemory = os.totalmem();
//     // Utiliser 80% de la mémoire totale comme limite
//     return Math.floor(totalMemory * 0.8);
//   }

//   /**
//    * Initialiser le monitoring de la mémoire
//    */
//   initializeMonitoring() {
//     // Surveiller l'utilisation mémoire toutes les 30 secondes
//     const memoryInterval = setInterval(() => {
//       this.checkMemoryUsage();
//     }, 30000);

//     this.registerInterval(memoryInterval);

//     // Forcer le GC si disponible toutes les 5 minutes
//     const gcInterval = setInterval(() => {
//       this.forceGarbageCollection();
//     }, 5 * 60 * 1000);

//     this.registerInterval(gcInterval);

//     // Nettoyer les caches expirés toutes les 10 minutes
//     const cacheCleanupInterval = setInterval(() => {
//       this.cleanupExpiredCaches();
//     }, 10 * 60 * 1000);

//     this.registerInterval(cacheCleanupInterval);

//     logger.info("✅ Gestionnaire de mémoire initialisé");
//   }

//   /**
//    * Enregistrer un interval pour nettoyage automatique
//    */
//   registerInterval(interval) {
//     this.intervals.add(interval);
//   }

//   /**
//    * Enregistrer un timeout pour nettoyage automatique
//    */
//   registerTimeout(timeout) {
//     this.timeouts.add(timeout);
//   }

//   /**
//    * Enregistrer un event listener pour nettoyage automatique
//    */
//   registerEventListener(target, event, listener) {
//     const key = `${target.constructor.name}_${event}`;
//     if (!this.eventListeners.has(key)) {
//       this.eventListeners.set(key, []);
//     }
//     this.eventListeners.get(key).push({ target, event, listener });
//   }

//   /**
//    * Enregistrer un pool de connexions
//    */
//   registerConnectionPool(pool) {
//     this.connectionPools.add(pool);
//   }

//   /**
//    * Enregistrer un cache
//    */
//   registerCache(cache) {
//     this.caches.add(cache);
//   }

//   /**
//    * Vérifier l'utilisation de la mémoire
//    */
//   checkMemoryUsage() {
//     const memUsage = process.memoryUsage();
//     const totalMemory = os.totalmem();
//     const freeMemory = os.freemem();

//     // Utiliser la mémoire RSS du processus Node.js plutôt que la mémoire système
//     const processMemoryMB = memUsage.rss / 1024 / 1024;
//     const totalMemoryMB = totalMemory / 1024 / 1024;
//     const memoryPercentage = Math.min(
//       (processMemoryMB / totalMemoryMB) * 100,
//       100
//     );

//     // Mettre à jour les statistiques
//     if (memUsage.heapUsed > this.memoryStats.peakUsage.heapUsed) {
//       this.memoryStats.peakUsage = memUsage;
//     }

//     // Log des statistiques détaillées
//     const stats = {
//       heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024), // MB
//       heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024), // MB
//       external: Math.round(memUsage.external / 1024 / 1024), // MB
//       rss: Math.round(memUsage.rss / 1024 / 1024), // MB
//       systemMemoryUsage: Math.round(memoryPercentage),
//       processMemoryMB: Math.round(processMemoryMB),
//       totalSystemMemoryMB: Math.round(totalMemoryMB),
//       freeMemory: Math.round(freeMemory / 1024 / 1024), // MB
//     };

//     // Alertes basées sur les seuils
//     if (memoryPercentage >= this.thresholds.criticalPercent) {
//       logger.error(
//         `🚨 CRITIQUE: Utilisation mémoire très élevée: ${stats.systemMemoryUsage}%`,
//         stats
//       );
//       this.triggerEmergencyCleanup();
//     } else if (memoryPercentage >= this.thresholds.warningPercent) {
//       logger.warn(
//         `⚠️ ATTENTION: Utilisation mémoire élevée: ${stats.systemMemoryUsage}%`,
//         stats
//       );
//       this.triggerAggressiveCleanup();
//     } else {
//       logger.info(
//         `📊 Mémoire: ${stats.systemMemoryUsage}% | Heap: ${stats.heapUsed}MB/${stats.heapTotal}MB | RSS: ${stats.rss}MB`
//       );
//     }

//     return stats;
//   }

//   /**
//    * Forcer le garbage collection si possible
//    */
//   forceGarbageCollection() {
//     if (global.gc) {
//       const beforeGc = process.memoryUsage();
//       global.gc();
//       const afterGc = process.memoryUsage();

//       this.memoryStats.gcCount++;
//       this.memoryStats.lastGcTime = Date.now();

//       const memoryFreed = beforeGc.heapUsed - afterGc.heapUsed;

//       if (memoryFreed > 1024 * 1024) {
//         // Plus de 1MB libéré
//         logger.info(
//           `🗑️ GC forcé: ${Math.round(memoryFreed / 1024 / 1024)}MB libérés`
//         );
//       }
//     } else {
//       logger.debug(
//         "GC non disponible. Démarrez Node.js avec --expose-gc pour activer"
//       );
//     }
//   }

//   /**
//    * Nettoyer les caches expirés
//    */
//   cleanupExpiredCaches() {
//     let totalCleaned = 0;

//     for (const cache of this.caches) {
//       try {
//         if (typeof cache.cleanup === "function") {
//           const before = cache.data ? cache.data.size : 0;
//           cache.cleanup();
//           const after = cache.data ? cache.data.size : 0;
//           totalCleaned += before - after;
//         }
//       } catch (error) {
//         logger.error("Erreur lors du nettoyage du cache:", error);
//       }
//     }

//     if (totalCleaned > 0) {
//       logger.info(
//         `🧹 Nettoyage des caches: ${totalCleaned} entrées supprimées`
//       );
//     }
//   }

//   /**
//    * Nettoyage agressif en cas d'utilisation mémoire élevée
//    */
//   triggerAggressiveCleanup() {
//     logger.info("🔧 Déclenchement du nettoyage agressif...");

//     // Nettoyer tous les caches
//     this.cleanupExpiredCaches();

//     // Forcer le GC
//     this.forceGarbageCollection();

//     // Informer les autres modules de libérer de la mémoire
//     process.emit("memoryPressure", "high");
//   }

//   /**
//    * Nettoyage d'urgence en cas d'utilisation critique
//    */
//   triggerEmergencyCleanup() {
//     logger.error("🆘 Déclenchement du nettoyage d'urgence!");

//     // Vider tous les caches
//     for (const cache of this.caches) {
//       try {
//         if (typeof cache.clear === "function") {
//           cache.clear();
//         } else if (typeof cache.flushAll === "function") {
//           cache.flushAll();
//         }
//       } catch (error) {
//         logger.error("Erreur lors du vidage du cache:", error);
//       }
//     }

//     // Forcer plusieurs GC
//     if (global.gc) {
//       for (let i = 0; i < 3; i++) {
//         global.gc();
//       }
//     }

//     // Informer les autres modules d'une situation critique
//     process.emit("memoryPressure", "critical");
//   }

//   /**
//    * Obtenir les statistiques de mémoire
//    */
//   getMemoryStats() {
//     return {
//       current: process.memoryUsage(),
//       initial: this.memoryStats.initialUsage,
//       peak: this.memoryStats.peakUsage,
//       gcCount: this.memoryStats.gcCount,
//       lastGcTime: this.memoryStats.lastGcTime,
//       systemMemory: {
//         total: os.totalmem(),
//         free: os.freemem(),
//         used: os.totalmem() - os.freemem(),
//       },
//     };
//   }

//   /**
//    * Configurer l'arrêt gracieux
//    */
//   setupGracefulShutdown() {
//     const shutdown = async (signal) => {
//       if (this.isShuttingDown) return;
//       this.isShuttingDown = true;

//       logger.info(`📴 Début de l'arrêt gracieux (signal: ${signal})...`);

//       await this.cleanup();

//       logger.info("✅ Nettoyage terminé");
//       process.exit(0);
//     };

//     process.on("SIGTERM", () => shutdown("SIGTERM"));
//     process.on("SIGINT", () => shutdown("SIGINT"));
//     process.on("SIGUSR2", () => shutdown("SIGUSR2")); // nodemon
//   }

//   /**
//    * Nettoyer toutes les ressources
//    */
//   async cleanup() {
//     logger.info("🧹 Nettoyage des ressources...");

//     // Nettoyer les intervals
//     for (const interval of this.intervals) {
//       clearInterval(interval);
//     }
//     this.intervals.clear();

//     // Nettoyer les timeouts
//     for (const timeout of this.timeouts) {
//       clearTimeout(timeout);
//     }
//     this.timeouts.clear();

//     // Nettoyer les event listeners
//     for (const [key, listeners] of this.eventListeners) {
//       for (const { target, event, listener } of listeners) {
//         try {
//           target.removeListener(event, listener);
//         } catch (error) {
//           logger.warn(
//             `Impossible de supprimer l'event listener ${key}:`,
//             error.message
//           );
//         }
//       }
//     }
//     this.eventListeners.clear();

//     // Fermer les pools de connexions
//     for (const pool of this.connectionPools) {
//       try {
//         if (typeof pool.close === "function") {
//           await pool.close();
//         } else if (typeof pool.end === "function") {
//           await pool.end();
//         }
//       } catch (error) {
//         logger.error(
//           "Erreur lors de la fermeture du pool de connexions:",
//           error
//         );
//       }
//     }

//     // Vider les caches
//     for (const cache of this.caches) {
//       try {
//         if (typeof cache.clear === "function") {
//           cache.clear();
//         } else if (typeof cache.flushAll === "function") {
//           cache.flushAll();
//         }
//       } catch (error) {
//         logger.error("Erreur lors du vidage du cache:", error);
//       }
//     }

//     // Forcer un dernier GC
//     this.forceGarbageCollection();
//   }

//   /**
//    * Créer un wrapper pour setInterval qui s'auto-nettoie
//    */
//   createManagedInterval(callback, interval) {
//     const managedInterval = setInterval(callback, interval);
//     this.registerInterval(managedInterval);
//     return managedInterval;
//   }

//   /**
//    * Créer un wrapper pour setTimeout qui s'auto-nettoie
//    */
//   createManagedTimeout(callback, timeout) {
//     const managedTimeout = setTimeout(() => {
//       this.timeouts.delete(managedTimeout);
//       callback();
//     }, timeout);
//     this.registerTimeout(managedTimeout);
//     return managedTimeout;
//   }
// }

// // Instance singleton
// const memoryManager = new MemoryManager();

// module.exports = memoryManager;
