// @ts-nocheck
function stryNS_9fa48() {
  var g = typeof globalThis === 'object' && globalThis && globalThis.Math === Math && globalThis || new Function("return this")();
  var ns = g.__stryker__ || (g.__stryker__ = {});
  if (ns.activeMutant === undefined && g.process && g.process.env && g.process.env.__STRYKER_ACTIVE_MUTANT__) {
    ns.activeMutant = g.process.env.__STRYKER_ACTIVE_MUTANT__;
  }
  function retrieveNS() {
    return ns;
  }
  stryNS_9fa48 = retrieveNS;
  return retrieveNS();
}
stryNS_9fa48();
function stryCov_9fa48() {
  var ns = stryNS_9fa48();
  var cov = ns.mutantCoverage || (ns.mutantCoverage = {
    static: {},
    perTest: {}
  });
  function cover() {
    var c = cov.static;
    if (ns.currentTestId) {
      c = cov.perTest[ns.currentTestId] = cov.perTest[ns.currentTestId] || {};
    }
    var a = arguments;
    for (var i = 0; i < a.length; i++) {
      c[a[i]] = (c[a[i]] || 0) + 1;
    }
  }
  stryCov_9fa48 = cover;
  cover.apply(null, arguments);
}
function stryMutAct_9fa48(id) {
  var ns = stryNS_9fa48();
  function isActive(id) {
    if (ns.activeMutant === id) {
      if (ns.hitCount !== void 0 && ++ns.hitCount > ns.hitLimit) {
        throw new Error('Stryker: Hit count limit reached (' + ns.hitCount + ')');
      }
      return true;
    }
    return false;
  }
  stryMutAct_9fa48 = isActive;
  return isActive(id);
}
const needRangeRepository = require("../repositories/NeedRangeRepository");
const logger = require("../logger");
const NeedRangeNotFoundError = require("../exceptions/needrange/NeedRangeNotFoundError");
const NeedRangeCreationError = require("../exceptions/needrange/NeedRangeCreationError");
const NeedRangeUpdateError = require("../exceptions/needrange/NeedRangeUpdateError");
const mongoose = require("mongoose");
class NeedRangeService {
  /**
   * Validates MongoDB ObjectId format
   * @param {string} id - ID to validate
   * @returns {boolean} - True if valid
   */
  isValidObjectId(id) {
    if (stryMutAct_9fa48("7497")) {
      {}
    } else {
      stryCov_9fa48("7497");
      return mongoose.Types.ObjectId.isValid(id);
    }
  }

  /**
   * Create a new need range
   * @param {Object} data - Need range data
   * @returns {Promise<Object>} Created need range
   */
  async createNeedRange(data) {
    if (stryMutAct_9fa48("7498")) {
      {}
    } else {
      stryCov_9fa48("7498");
      try {
        if (stryMutAct_9fa48("7499")) {
          {}
        } else {
          stryCov_9fa48("7499");
          logger.info("Creating new need range");
          return await needRangeRepository.create(data);
        }
      } catch (error) {
        if (stryMutAct_9fa48("7501")) {
          {}
        } else {
          stryCov_9fa48("7501");
          logger.error("Error creating need range:", error);
          throw new NeedRangeCreationError();
        }
      }
    }
  }

  /**
   * Get need range by ID
   * @param {string} id - Need range ID
   * @returns {Promise<Object>} Need range data
   */
  async getNeedRangeById(id) {
    if (stryMutAct_9fa48("7503")) {
      {}
    } else {
      stryCov_9fa48("7503");
      try {
        if (stryMutAct_9fa48("7504")) {
          {}
        } else {
          stryCov_9fa48("7504");
          logger.info(`Getting need range by ID: ${id}`);
          if (stryMutAct_9fa48("7508") ? false : stryMutAct_9fa48("7507") ? true : stryMutAct_9fa48("7506") ? this.isValidObjectId(id) : (stryCov_9fa48("7506", "7507", "7508"), !this.isValidObjectId(id))) {
            if (stryMutAct_9fa48("7509")) {
              {}
            } else {
              stryCov_9fa48("7509");
              logger.warn(`Invalid need range ID format: ${id}`);
              throw new NeedRangeNotFoundError();
            }
          }
          const needRange = await needRangeRepository.findById(id);
          if (stryMutAct_9fa48("7513") ? false : stryMutAct_9fa48("7512") ? true : stryMutAct_9fa48("7511") ? needRange : (stryCov_9fa48("7511", "7512", "7513"), !needRange)) {
            if (stryMutAct_9fa48("7514")) {
              {}
            } else {
              stryCov_9fa48("7514");
              logger.warn(`Need range not found with ID: ${id}`);
              throw new NeedRangeNotFoundError();
            }
          }
          return needRange;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7516")) {
          {}
        } else {
          stryCov_9fa48("7516");
          logger.error(`Error getting need range by ID: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get all need ranges
   * @param {Object} query - Query parameters
   * @returns {Promise<Array>} List of need ranges
   */
  async getAllNeedRanges(query = {}) {
    if (stryMutAct_9fa48("7518")) {
      {}
    } else {
      stryCov_9fa48("7518");
      try {
        if (stryMutAct_9fa48("7519")) {
          {}
        } else {
          stryCov_9fa48("7519");
          logger.info("Getting all need ranges");
          return await needRangeRepository.findAll(query);
        }
      } catch (error) {
        if (stryMutAct_9fa48("7521")) {
          {}
        } else {
          stryCov_9fa48("7521");
          logger.error("Error getting all need ranges:", error);
          throw error;
        }
      }
    }
  }

  /**
   * Update need range by ID
   * @param {string} id - Need range ID
   * @param {Object} data - Updated need range data
   * @returns {Promise<Object>} Updated need range
   */
  async updateNeedRange(id, data) {
    if (stryMutAct_9fa48("7523")) {
      {}
    } else {
      stryCov_9fa48("7523");
      try {
        if (stryMutAct_9fa48("7524")) {
          {}
        } else {
          stryCov_9fa48("7524");
          logger.info(`Updating need range with ID: ${id}`);
          if (stryMutAct_9fa48("7528") ? false : stryMutAct_9fa48("7527") ? true : stryMutAct_9fa48("7526") ? this.isValidObjectId(id) : (stryCov_9fa48("7526", "7527", "7528"), !this.isValidObjectId(id))) {
            if (stryMutAct_9fa48("7529")) {
              {}
            } else {
              stryCov_9fa48("7529");
              logger.warn(`Invalid need range ID format: ${id}`);
              throw new NeedRangeNotFoundError();
            }
          }
          const updatedNeedRange = await needRangeRepository.update(id, data);
          if (stryMutAct_9fa48("7533") ? false : stryMutAct_9fa48("7532") ? true : stryMutAct_9fa48("7531") ? updatedNeedRange : (stryCov_9fa48("7531", "7532", "7533"), !updatedNeedRange)) {
            if (stryMutAct_9fa48("7534")) {
              {}
            } else {
              stryCov_9fa48("7534");
              logger.warn(`Need range not found with ID: ${id}`);
              throw new NeedRangeNotFoundError();
            }
          }
          return updatedNeedRange;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7536")) {
          {}
        } else {
          stryCov_9fa48("7536");
          logger.error(`Error updating need range: ${error.message}`);
          throw new NeedRangeUpdateError();
        }
      }
    }
  }

  /**
   * Delete need range by ID
   * @param {string} id - Need range ID
   * @returns {Promise<Object>} Deleted need range
   */
  async deleteNeedRange(id) {
    if (stryMutAct_9fa48("7538")) {
      {}
    } else {
      stryCov_9fa48("7538");
      try {
        if (stryMutAct_9fa48("7539")) {
          {}
        } else {
          stryCov_9fa48("7539");
          logger.info(`Deleting need range with ID: ${id}`);
          if (stryMutAct_9fa48("7543") ? false : stryMutAct_9fa48("7542") ? true : stryMutAct_9fa48("7541") ? this.isValidObjectId(id) : (stryCov_9fa48("7541", "7542", "7543"), !this.isValidObjectId(id))) {
            if (stryMutAct_9fa48("7544")) {
              {}
            } else {
              stryCov_9fa48("7544");
              logger.warn(`Invalid need range ID format: ${id}`);
              throw new NeedRangeNotFoundError();
            }
          }
          const deletedNeedRange = await needRangeRepository.delete(id);
          if (stryMutAct_9fa48("7548") ? false : stryMutAct_9fa48("7547") ? true : stryMutAct_9fa48("7546") ? deletedNeedRange : (stryCov_9fa48("7546", "7547", "7548"), !deletedNeedRange)) {
            if (stryMutAct_9fa48("7549")) {
              {}
            } else {
              stryCov_9fa48("7549");
              logger.warn(`Need range not found with ID: ${id}`);
              throw new NeedRangeNotFoundError();
            }
          }
          return deletedNeedRange;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7551")) {
          {}
        } else {
          stryCov_9fa48("7551");
          logger.error(`Error deleting need range: ${error.message}`);
          throw error;
        }
      }
    }
  }
}
module.exports = new NeedRangeService();