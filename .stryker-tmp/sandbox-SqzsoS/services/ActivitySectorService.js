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
const activitySectorRepository = require("../repositories/ActivitySectorRepository");
const logger = require("../logger");
const ActivitySectorFetchFailedError = require("../exceptions/activitySector/ActivitySectorFetchFailedError");
const ActivitySectorNotFoundError = require("../exceptions/activitySector/ActivitySectorNotFoundError");

/**
 * Service for activity sector related operations
 */
class ActivitySectorService {
  /**
   * Get all activity sectors
   * @returns {Promise<Array>} List of activity sectors
   * @throws {ActivitySectorFetchFailedError} If an error occurs during fetching
   */
  async getAllActivitySectors() {
    if (stryMutAct_9fa48("5018")) {
      {}
    } else {
      stryCov_9fa48("5018");
      try {
        if (stryMutAct_9fa48("5019")) {
          {}
        } else {
          stryCov_9fa48("5019");
          const sectors = await activitySectorRepository.findAll();
          return sectors;
        }
      } catch (error) {
        if (stryMutAct_9fa48("5020")) {
          {}
        } else {
          stryCov_9fa48("5020");
          logger.error("Error in ActivitySectorService.getAllActivitySectors:", error);
          throw new ActivitySectorFetchFailedError();
        }
      }
    }
  }

  /**
   * Get activity sector by ID
   * @param {string} id - Activity sector ID
   * @returns {Promise<Object>} Activity sector
   * @throws {ActivitySectorNotFoundError} If activity sector is not found
   * @throws {ActivitySectorFetchFailedError} If an error occurs during fetching
   */
  async getActivitySectorById(id) {
    if (stryMutAct_9fa48("5022")) {
      {}
    } else {
      stryCov_9fa48("5022");
      try {
        if (stryMutAct_9fa48("5023")) {
          {}
        } else {
          stryCov_9fa48("5023");
          const sector = await activitySectorRepository.findById(id);
          if (stryMutAct_9fa48("5026") ? false : stryMutAct_9fa48("5025") ? true : stryMutAct_9fa48("5024") ? sector : (stryCov_9fa48("5024", "5025", "5026"), !sector)) {
            if (stryMutAct_9fa48("5027")) {
              {}
            } else {
              stryCov_9fa48("5027");
              throw new ActivitySectorNotFoundError();
            }
          }
          return sector;
        }
      } catch (error) {
        if (stryMutAct_9fa48("5028")) {
          {}
        } else {
          stryCov_9fa48("5028");
          logger.error(`Error in ActivitySectorService.getActivitySectorById(${id}):`, error);
          if (stryMutAct_9fa48("5031") ? false : stryMutAct_9fa48("5030") ? true : (stryCov_9fa48("5030", "5031"), error instanceof ActivitySectorNotFoundError)) {
            if (stryMutAct_9fa48("5032")) {
              {}
            } else {
              stryCov_9fa48("5032");
              throw error;
            }
          }
          throw new ActivitySectorFetchFailedError();
        }
      }
    }
  }
}
module.exports = new ActivitySectorService();