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
const InstitutionRepository = require("../repositories/InstitutionRepository");
const ProgramRepository = require("../repositories/ProgramRepository");
const UserRepository = require("../repositories/UserRepository");
const InstitutionCreationError = require("../exceptions/Institution/InstitutionCreationError");
const InstitutionFetchError = require("../exceptions/Institution/InstitutionFetchError");
const InstitutionNotFoundError = require("../exceptions/Institution/InstitutionNotFoundError");
const InstitutionUpdateError = require("../exceptions/Institution/InstitutionUpdateError");
const {
  ProgramStatus
} = require("../utils/enum");
class InstitutionService {
  async createInstitution(payload) {
    if (stryMutAct_9fa48("7430")) {
      {}
    } else {
      stryCov_9fa48("7430");
      try {
        if (stryMutAct_9fa48("7431")) {
          {}
        } else {
          stryCov_9fa48("7431");
          return await InstitutionRepository.create(payload);
        }
      } catch (error) {
        if (stryMutAct_9fa48("7432")) {
          {}
        } else {
          stryCov_9fa48("7432");
          throw new InstitutionCreationError();
        }
      }
    }
  }
  async updateInstitution(id, payload) {
    if (stryMutAct_9fa48("7433")) {
      {}
    } else {
      stryCov_9fa48("7433");
      try {
        if (stryMutAct_9fa48("7434")) {
          {}
        } else {
          stryCov_9fa48("7434");
          const updated = await InstitutionRepository.update(id, payload);
          if (stryMutAct_9fa48("7437") ? false : stryMutAct_9fa48("7436") ? true : stryMutAct_9fa48("7435") ? updated : (stryCov_9fa48("7435", "7436", "7437"), !updated)) {
            if (stryMutAct_9fa48("7438")) {
              {}
            } else {
              stryCov_9fa48("7438");
              throw new InstitutionNotFoundError();
            }
          }
          return updated;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7439")) {
          {}
        } else {
          stryCov_9fa48("7439");
          if (stryMutAct_9fa48("7441") ? false : stryMutAct_9fa48("7440") ? true : (stryCov_9fa48("7440", "7441"), error instanceof InstitutionNotFoundError)) {
            if (stryMutAct_9fa48("7442")) {
              {}
            } else {
              stryCov_9fa48("7442");
              throw error;
            }
          }
          throw new InstitutionUpdateError();
        }
      }
    }
  }
  async updateAfterFirstInscription(userId, institutionId, payload) {
    if (stryMutAct_9fa48("7443")) {
      {}
    } else {
      stryCov_9fa48("7443");
      try {
        if (stryMutAct_9fa48("7444")) {
          {}
        } else {
          stryCov_9fa48("7444");
          const updatedInstitution = await this.updateInstitution(institutionId, payload.institution);
          const programData = stryMutAct_9fa48("7445") ? {} : (stryCov_9fa48("7445"), {
            institutionId,
            name: payload.program.name,
            targetInstitutionId: payload.program.targetInstitutionId,
            status: ProgramStatus.OPEN
          });
          await ProgramRepository.save(programData);
          await UserRepository.updateUser(userId, stryMutAct_9fa48("7446") ? {} : (stryCov_9fa48("7446"), {
            alreadyLogin: stryMutAct_9fa48("7447") ? false : (stryCov_9fa48("7447"), true)
          }));
          return updatedInstitution;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7448")) {
          {}
        } else {
          stryCov_9fa48("7448");
          throw error;
        }
      }
    }
  }
  async getAllInstitutions() {
    if (stryMutAct_9fa48("7449")) {
      {}
    } else {
      stryCov_9fa48("7449");
      try {
        if (stryMutAct_9fa48("7450")) {
          {}
        } else {
          stryCov_9fa48("7450");
          return await InstitutionRepository.findAll();
        }
      } catch (error) {
        if (stryMutAct_9fa48("7451")) {
          {}
        } else {
          stryCov_9fa48("7451");
          throw new InstitutionFetchError();
        }
      }
    }
  }
  async getAllInstitutionsByStatuts(status) {
    if (stryMutAct_9fa48("7452")) {
      {}
    } else {
      stryCov_9fa48("7452");
      try {
        if (stryMutAct_9fa48("7453")) {
          {}
        } else {
          stryCov_9fa48("7453");
          return await InstitutionRepository.findByStatus(status);
        }
      } catch (error) {
        if (stryMutAct_9fa48("7454")) {
          {}
        } else {
          stryCov_9fa48("7454");
          throw new InstitutionFetchError();
        }
      }
    }
  }
  async getInstitutionByName(name) {
    if (stryMutAct_9fa48("7455")) {
      {}
    } else {
      stryCov_9fa48("7455");
      try {
        if (stryMutAct_9fa48("7456")) {
          {}
        } else {
          stryCov_9fa48("7456");
          const institution = await InstitutionRepository.findByName(name);
          if (stryMutAct_9fa48("7459") ? false : stryMutAct_9fa48("7458") ? true : stryMutAct_9fa48("7457") ? institution : (stryCov_9fa48("7457", "7458", "7459"), !institution)) {
            if (stryMutAct_9fa48("7460")) {
              {}
            } else {
              stryCov_9fa48("7460");
              throw new InstitutionNotFoundError();
            }
          }
          return institution;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7461")) {
          {}
        } else {
          stryCov_9fa48("7461");
          if (stryMutAct_9fa48("7463") ? false : stryMutAct_9fa48("7462") ? true : (stryCov_9fa48("7462", "7463"), error instanceof InstitutionNotFoundError)) {
            if (stryMutAct_9fa48("7464")) {
              {}
            } else {
              stryCov_9fa48("7464");
              throw error;
            }
          }
          throw new InstitutionFetchError();
        }
      }
    }
  }
  async getInstitutionById(id) {
    if (stryMutAct_9fa48("7465")) {
      {}
    } else {
      stryCov_9fa48("7465");
      try {
        if (stryMutAct_9fa48("7466")) {
          {}
        } else {
          stryCov_9fa48("7466");
          const institution = await InstitutionRepository.findById(id);
          if (stryMutAct_9fa48("7469") ? false : stryMutAct_9fa48("7468") ? true : stryMutAct_9fa48("7467") ? institution : (stryCov_9fa48("7467", "7468", "7469"), !institution)) {
            if (stryMutAct_9fa48("7470")) {
              {}
            } else {
              stryCov_9fa48("7470");
              throw new InstitutionNotFoundError();
            }
          }
          return institution;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7471")) {
          {}
        } else {
          stryCov_9fa48("7471");
          if (stryMutAct_9fa48("7473") ? false : stryMutAct_9fa48("7472") ? true : (stryCov_9fa48("7472", "7473"), error instanceof InstitutionNotFoundError)) {
            if (stryMutAct_9fa48("7474")) {
              {}
            } else {
              stryCov_9fa48("7474");
              throw error;
            }
          }
          throw new InstitutionFetchError();
        }
      }
    }
  }
  async getInstitutionByAdminId(id) {
    if (stryMutAct_9fa48("7475")) {
      {}
    } else {
      stryCov_9fa48("7475");
      try {
        if (stryMutAct_9fa48("7476")) {
          {}
        } else {
          stryCov_9fa48("7476");
          const institution = await InstitutionRepository.findByAdminId(id);
          if (stryMutAct_9fa48("7479") ? false : stryMutAct_9fa48("7478") ? true : stryMutAct_9fa48("7477") ? institution : (stryCov_9fa48("7477", "7478", "7479"), !institution)) {
            if (stryMutAct_9fa48("7480")) {
              {}
            } else {
              stryCov_9fa48("7480");
              throw new InstitutionNotFoundError();
            }
          }
          return institution;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7481")) {
          {}
        } else {
          stryCov_9fa48("7481");
          if (stryMutAct_9fa48("7483") ? false : stryMutAct_9fa48("7482") ? true : (stryCov_9fa48("7482", "7483"), error instanceof InstitutionNotFoundError)) {
            if (stryMutAct_9fa48("7484")) {
              {}
            } else {
              stryCov_9fa48("7484");
              throw error;
            }
          }
          throw new InstitutionFetchError();
        }
      }
    }
  }
  async getInstitutionsByType(type) {
    if (stryMutAct_9fa48("7485")) {
      {}
    } else {
      stryCov_9fa48("7485");
      try {
        if (stryMutAct_9fa48("7486")) {
          {}
        } else {
          stryCov_9fa48("7486");
          return await InstitutionRepository.findByType(type);
        }
      } catch (error) {
        if (stryMutAct_9fa48("7487")) {
          {}
        } else {
          stryCov_9fa48("7487");
          throw error;
        }
      }
    }
  }
}
module.exports = new InstitutionService();