const NodeCache = require("node-cache");
// const memoryManager = require("../utils/memoryManager");

// create a cache instance with a TTL of 3 days and memory management
const cache = new NodeCache({
  stdTTL: 3 * 24 * 60 * 60,
  checkperiod: 600, // Check for expired keys every 10 minutes
  maxKeys: 10000, // Limit cache size to prevent memory leaks
  deleteOnExpire: true,
  useClones: false, // Performance optimization
});

// Register cache with memory manager for monitoring and cleanup
// memoryManager.registerCache(cache);

const setCache = (key, value) => {
  return new Promise((resolve, reject) => {
    const success = cache.set(key, value);
    if (success) {
      resolve(true);
    } else {
      reject(new Error("Failed to set cache"));
    }
  });
};

const getCache = (key) => {
  return new Promise((resolve, reject) => {
    const value = cache.get(key);
    if (value) {
      resolve(value);
    } else {
      resolve(null);
    }
  });
};

const clearCache = () => {
  return new Promise((resolve, reject) => {
    const success = cache.flushAll();
    if (success) {
      resolve(true);
    } else {
      reject(new Error("Failed to clear cache"));
    }
  });
};

const deleteCache = (key) => {
  return new Promise((resolve, reject) => {
    const deleted = cache.del(key);
    if (deleted >= 0) {
      resolve(true);
    } else {
      reject(new Error("Failed to delete cache"));
    }
  });
};

module.exports = { setCache, getCache, clearCache, deleteCache };
