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
const OptionRepository = require("../repositories/OptionRepository");
const OptionLabelNotAvailableError = require("../exceptions/option/OptionLabelNotAvailableError");
const OptionCreationError = require("../exceptions/option/OptionCreationError");
const OptionProcessingError = require("../exceptions/option/OptionProcessingError");
const logger = require("../logger");
class OptionService {
  async createOption(payload, translations) {
    if (stryMutAct_9fa48("7553")) {
      {}
    } else {
      stryCov_9fa48("7553");
      try {
        if (stryMutAct_9fa48("7554")) {
          {}
        } else {
          stryCov_9fa48("7554");
          return await OptionRepository.create(payload, translations);
        }
      } catch (error) {
        if (stryMutAct_9fa48("7555")) {
          {}
        } else {
          stryCov_9fa48("7555");
          logger.error(`Error in createOption: ${error.message}`);
          throw new OptionCreationError();
        }
      }
    }
  }
  async getAllOptionsByLanguage(isoCode) {
    if (stryMutAct_9fa48("7557")) {
      {}
    } else {
      stryCov_9fa48("7557");
      try {
        if (stryMutAct_9fa48("7558")) {
          {}
        } else {
          stryCov_9fa48("7558");
          const options = await OptionRepository.findAllSortedByDate();
          const response = options.map(option => {
            if (stryMutAct_9fa48("7559")) {
              {}
            } else {
              stryCov_9fa48("7559");
              const optionObject = option.toObject ? option.toObject() : option;
              const label = optionObject[isoCode];
              if (stryMutAct_9fa48("7562") ? false : stryMutAct_9fa48("7561") ? true : stryMutAct_9fa48("7560") ? label : (stryCov_9fa48("7560", "7561", "7562"), !label)) {
                if (stryMutAct_9fa48("7563")) {
                  {}
                } else {
                  stryCov_9fa48("7563");
                  logger.warn(`Label not available for isoCode=${isoCode}, optionId=${optionObject._id}`);
                  throw new OptionLabelNotAvailableError();
                }
              }
              delete optionObject.en;
              delete optionObject.fr;
              return stryMutAct_9fa48("7565") ? {} : (stryCov_9fa48("7565"), {
                ...optionObject,
                label,
                type: optionObject.type,
                position: optionObject.position
              });
            }
          });

          // Group options by importance instead of by type
          const groupedOptions = stryMutAct_9fa48("7566") ? {} : (stryCov_9fa48("7566"), {
            optionsImportant: stryMutAct_9fa48("7567") ? response : (stryCov_9fa48("7567"), response.filter(stryMutAct_9fa48("7568") ? () => undefined : (stryCov_9fa48("7568"), option => option.isItImportant))),
            optionsNotImportant: stryMutAct_9fa48("7569") ? response : (stryCov_9fa48("7569"), response.filter(stryMutAct_9fa48("7570") ? () => undefined : (stryCov_9fa48("7570"), option => stryMutAct_9fa48("7571") ? option.isItImportant : (stryCov_9fa48("7571"), !option.isItImportant))))
          });
          return groupedOptions;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7572")) {
          {}
        } else {
          stryCov_9fa48("7572");
          logger.error(`Error in getAllOptionsByLanguage: ${error.message}`);
          if (stryMutAct_9fa48("7575") ? false : stryMutAct_9fa48("7574") ? true : (stryCov_9fa48("7574", "7575"), error instanceof OptionLabelNotAvailableError)) {
            if (stryMutAct_9fa48("7576")) {
              {}
            } else {
              stryCov_9fa48("7576");
              throw error;
            }
          }
          throw new OptionProcessingError();
        }
      }
    }
  }
}
module.exports = new OptionService();