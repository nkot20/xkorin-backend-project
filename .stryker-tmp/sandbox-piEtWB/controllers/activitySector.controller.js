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
const activitySectorService = require("../services/ActivitySectorService");
const CustomError = require("../exceptions/CustomError");
const logger = require("../logger");
const ActivitySectorFetchFailedError = require("../exceptions/activitySector/ActivitySectorFetchFailedError");
const ActivitySectorNotFoundError = require("../exceptions/activitySector/ActivitySectorNotFoundError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");

/**
 * Convert a Mongoose document to a plain JavaScript object
 * @param {Object} doc - Mongoose document
 * @returns {Object} Plain JavaScript object
 */
function mongooseToObject(doc) {
  if (stryMutAct_9fa48("0")) {
    {}
  } else {
    stryCov_9fa48("0");
    if (stryMutAct_9fa48("3") ? false : stryMutAct_9fa48("2") ? true : stryMutAct_9fa48("1") ? doc : (stryCov_9fa48("1", "2", "3"), !doc)) return null;

    // If it's already a plain object (or has been converted)
    if (stryMutAct_9fa48("6") ? !doc.toObject || !doc._doc : stryMutAct_9fa48("5") ? false : stryMutAct_9fa48("4") ? true : (stryCov_9fa48("4", "5", "6"), (stryMutAct_9fa48("7") ? doc.toObject : (stryCov_9fa48("7"), !doc.toObject)) && (stryMutAct_9fa48("8") ? doc._doc : (stryCov_9fa48("8"), !doc._doc)))) return doc;

    // Use toObject if available, otherwise use _doc
    return doc.toObject ? doc.toObject() : stryMutAct_9fa48("9") ? {} : (stryCov_9fa48("9"), {
      ...doc._doc
    });
  }
}

/**
 * Apply language labels to activity sector data
 * @param {Object|Array} data - Activity sector data
 * @param {String} isoCode - Language code (fr, en)
 * @returns {Object|Array} Data with labels in requested language
 */
function applyLanguageLabels(data, isoCode) {
  if (stryMutAct_9fa48("10")) {
    {}
  } else {
    stryCov_9fa48("10");
    // Default language if not specified
    const lang = stryMutAct_9fa48("13") ? isoCode && "fr" : stryMutAct_9fa48("12") ? false : stryMutAct_9fa48("11") ? true : (stryCov_9fa48("11", "12", "13"), isoCode || "fr");

    // If it's an array, apply to each element
    if (stryMutAct_9fa48("16") ? false : stryMutAct_9fa48("15") ? true : (stryCov_9fa48("15", "16"), Array.isArray(data))) {
      if (stryMutAct_9fa48("17")) {
        {}
      } else {
        stryCov_9fa48("17");
        return data.map(stryMutAct_9fa48("18") ? () => undefined : (stryCov_9fa48("18"), item => applyLanguageLabels(item, lang)));
      }
    }

    // Convert Mongoose document to JavaScript object
    const sector = mongooseToObject(data);
    if (stryMutAct_9fa48("21") ? false : stryMutAct_9fa48("20") ? true : stryMutAct_9fa48("19") ? sector : (stryCov_9fa48("19", "20", "21"), !sector)) return null;

    // Create a copy to avoid modifying the original
    let result = stryMutAct_9fa48("22") ? {} : (stryCov_9fa48("22"), {
      ...sector
    });

    // Format with ACTIVITY_SECTOR
    if (stryMutAct_9fa48("24") ? false : stryMutAct_9fa48("23") ? true : (stryCov_9fa48("23", "24"), sector.ACTIVITY_SECTOR)) {
      if (stryMutAct_9fa48("25")) {
        {}
      } else {
        stryCov_9fa48("25");
        result.ACTIVITY_SECTOR = stryMutAct_9fa48("26") ? {} : (stryCov_9fa48("26"), {
          ...sector.ACTIVITY_SECTOR
        });

        // Extract title in requested language
        if (stryMutAct_9fa48("29") ? result.ACTIVITY_SECTOR.Title || result.ACTIVITY_SECTOR.Title[lang] : stryMutAct_9fa48("28") ? false : stryMutAct_9fa48("27") ? true : (stryCov_9fa48("27", "28", "29"), result.ACTIVITY_SECTOR.Title && result.ACTIVITY_SECTOR.Title[lang])) {
          if (stryMutAct_9fa48("30")) {
            {}
          } else {
            stryCov_9fa48("30");
            result.ACTIVITY_SECTOR.Title = result.ACTIVITY_SECTOR.Title[lang];
          }
        }

        // Transform ACTIVITY array
        if (stryMutAct_9fa48("33") ? result.ACTIVITY_SECTOR.ACTIVITY || Array.isArray(result.ACTIVITY_SECTOR.ACTIVITY) : stryMutAct_9fa48("32") ? false : stryMutAct_9fa48("31") ? true : (stryCov_9fa48("31", "32", "33"), result.ACTIVITY_SECTOR.ACTIVITY && Array.isArray(result.ACTIVITY_SECTOR.ACTIVITY))) {
          if (stryMutAct_9fa48("34")) {
            {}
          } else {
            stryCov_9fa48("34");
            result.ACTIVITY_SECTOR.ACTIVITY = result.ACTIVITY_SECTOR.ACTIVITY.map(stryMutAct_9fa48("35") ? () => undefined : (stryCov_9fa48("35"), act => stryMutAct_9fa48("36") ? {} : (stryCov_9fa48("36"), {
              NAF: act.NAF,
              activity: (stryMutAct_9fa48("39") ? act.activity || act.activity[lang] : stryMutAct_9fa48("38") ? false : stryMutAct_9fa48("37") ? true : (stryCov_9fa48("37", "38", "39"), act.activity && act.activity[lang])) ? act.activity[lang] : act.activity
            })));
          }
        }
      }
    } // Old format (Title and ACTIVITY at root level)
    else if (stryMutAct_9fa48("41") ? false : stryMutAct_9fa48("40") ? true : (stryCov_9fa48("40", "41"), sector.Title)) {
      if (stryMutAct_9fa48("42")) {
        {}
      } else {
        stryCov_9fa48("42");
        // Extract title in requested language
        if (stryMutAct_9fa48("44") ? false : stryMutAct_9fa48("43") ? true : (stryCov_9fa48("43", "44"), sector.Title[lang])) {
          if (stryMutAct_9fa48("45")) {
            {}
          } else {
            stryCov_9fa48("45");
            result.Title = sector.Title[lang];
          }
        }

        // Transform ACTIVITY array
        if (stryMutAct_9fa48("48") ? sector.ACTIVITY || Array.isArray(sector.ACTIVITY) : stryMutAct_9fa48("47") ? false : stryMutAct_9fa48("46") ? true : (stryCov_9fa48("46", "47", "48"), sector.ACTIVITY && Array.isArray(sector.ACTIVITY))) {
          if (stryMutAct_9fa48("49")) {
            {}
          } else {
            stryCov_9fa48("49");
            result.ACTIVITY = sector.ACTIVITY.map(stryMutAct_9fa48("50") ? () => undefined : (stryCov_9fa48("50"), act => stryMutAct_9fa48("51") ? {} : (stryCov_9fa48("51"), {
              NAF: act.NAF,
              activity: (stryMutAct_9fa48("54") ? act.activity || act.activity[lang] : stryMutAct_9fa48("53") ? false : stryMutAct_9fa48("52") ? true : (stryCov_9fa48("52", "53", "54"), act.activity && act.activity[lang])) ? act.activity[lang] : act.activity
            })));
          }
        }
      }
    }
    return result;
  }
}

/**
 * Controller for activity sector operations
 */
class ActivitySectorController {
  /**
   * Get all activity sectors
   * @route GET /activity-sectors/all
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Promise<Object>} Activity sectors list
   */
  async getAllActivitySectors(req, res) {
    if (stryMutAct_9fa48("55")) {
      {}
    } else {
      stryCov_9fa48("55");
      try {
        if (stryMutAct_9fa48("56")) {
          {}
        } else {
          stryCov_9fa48("56");
          let sectors = await activitySectorService.getAllActivitySectors();
          const isoCode = stryMutAct_9fa48("59") ? req.lang && "fr" : stryMutAct_9fa48("58") ? false : stryMutAct_9fa48("57") ? true : (stryCov_9fa48("57", "58", "59"), req.lang || "fr");

          // Apply labels in requested language
          const localizedSectors = applyLanguageLabels(sectors, isoCode);
          return res.status(200).json(stryMutAct_9fa48("61") ? {} : (stryCov_9fa48("61"), {
            success: stryMutAct_9fa48("62") ? false : (stryCov_9fa48("62"), true),
            message: "Activity sectors retrieved successfully",
            data: localizedSectors
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("64")) {
          {}
        } else {
          stryCov_9fa48("64");
          logger.error("Error in getAllActivitySectors controller:", error.message);
          const isoCode = stryMutAct_9fa48("68") ? req.lang && "fr" : stryMutAct_9fa48("67") ? false : stryMutAct_9fa48("66") ? true : (stryCov_9fa48("66", "67", "68"), req.lang || "fr");
          if (stryMutAct_9fa48("71") ? false : stryMutAct_9fa48("70") ? true : (stryCov_9fa48("70", "71"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("72")) {
              {}
            } else {
              stryCov_9fa48("72");
              return res.status(error.status).json(stryMutAct_9fa48("73") ? {} : (stryCov_9fa48("73"), {
                success: stryMutAct_9fa48("74") ? true : (stryCov_9fa48("74"), false),
                code: error.code,
                message: stryMutAct_9fa48("77") ? error.messages[isoCode] && error.messages["en"] : stryMutAct_9fa48("76") ? false : stryMutAct_9fa48("75") ? true : (stryCov_9fa48("75", "76", "77"), error.messages[isoCode] || error.messages["en"])
              }));
            }
          }
          const internalError = new GeneralInternalServerError();
          return res.status(internalError.status).json(stryMutAct_9fa48("79") ? {} : (stryCov_9fa48("79"), {
            success: stryMutAct_9fa48("80") ? true : (stryCov_9fa48("80"), false),
            code: internalError.code,
            message: stryMutAct_9fa48("83") ? internalError.messages[isoCode] && internalError.messages["en"] : stryMutAct_9fa48("82") ? false : stryMutAct_9fa48("81") ? true : (stryCov_9fa48("81", "82", "83"), internalError.messages[isoCode] || internalError.messages["en"])
          }));
        }
      }
    }
  }

  /**
   * Get activity sector by ID
   * @route GET /activity-sectors/:id
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Promise<Object>} Activity sector
   */
  async getActivitySectorById(req, res) {
    if (stryMutAct_9fa48("85")) {
      {}
    } else {
      stryCov_9fa48("85");
      try {
        if (stryMutAct_9fa48("86")) {
          {}
        } else {
          stryCov_9fa48("86");
          const {
            id
          } = req.params;
          if (stryMutAct_9fa48("89") ? false : stryMutAct_9fa48("88") ? true : stryMutAct_9fa48("87") ? id : (stryCov_9fa48("87", "88", "89"), !id)) {
            if (stryMutAct_9fa48("90")) {
              {}
            } else {
              stryCov_9fa48("90");
              return res.status(400).json(stryMutAct_9fa48("91") ? {} : (stryCov_9fa48("91"), {
                success: stryMutAct_9fa48("92") ? true : (stryCov_9fa48("92"), false),
                code: "MISSING_PARAMETER",
                message: "Activity sector ID is required"
              }));
            }
          }
          const sector = await activitySectorService.getActivitySectorById(id);
          const isoCode = stryMutAct_9fa48("97") ? req.lang && "fr" : stryMutAct_9fa48("96") ? false : stryMutAct_9fa48("95") ? true : (stryCov_9fa48("95", "96", "97"), req.lang || "fr");

          // Apply labels in requested language
          const localizedSector = applyLanguageLabels(sector, isoCode);
          return res.status(200).json(stryMutAct_9fa48("99") ? {} : (stryCov_9fa48("99"), {
            success: stryMutAct_9fa48("100") ? false : (stryCov_9fa48("100"), true),
            message: "Activity sector retrieved successfully",
            data: localizedSector
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("102")) {
          {}
        } else {
          stryCov_9fa48("102");
          logger.error(`Error in getActivitySectorById controller: ${error.message}`);
          const isoCode = stryMutAct_9fa48("106") ? req.lang && "fr" : stryMutAct_9fa48("105") ? false : stryMutAct_9fa48("104") ? true : (stryCov_9fa48("104", "105", "106"), req.lang || "fr");
          if (stryMutAct_9fa48("109") ? false : stryMutAct_9fa48("108") ? true : (stryCov_9fa48("108", "109"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("110")) {
              {}
            } else {
              stryCov_9fa48("110");
              return res.status(error.status).json(stryMutAct_9fa48("111") ? {} : (stryCov_9fa48("111"), {
                success: stryMutAct_9fa48("112") ? true : (stryCov_9fa48("112"), false),
                code: error.code,
                message: stryMutAct_9fa48("115") ? error.messages[isoCode] && error.messages["en"] : stryMutAct_9fa48("114") ? false : stryMutAct_9fa48("113") ? true : (stryCov_9fa48("113", "114", "115"), error.messages[isoCode] || error.messages["en"])
              }));
            }
          }
          const internalError = new GeneralInternalServerError();
          return res.status(internalError.status).json(stryMutAct_9fa48("117") ? {} : (stryCov_9fa48("117"), {
            success: stryMutAct_9fa48("118") ? true : (stryCov_9fa48("118"), false),
            code: internalError.code,
            message: stryMutAct_9fa48("121") ? internalError.messages[isoCode] && internalError.messages["en"] : stryMutAct_9fa48("120") ? false : stryMutAct_9fa48("119") ? true : (stryCov_9fa48("119", "120", "121"), internalError.messages[isoCode] || internalError.messages["en"])
          }));
        }
      }
    }
  }
}
module.exports = new ActivitySectorController();