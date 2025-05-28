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
const CompanyRepository = require('../repositories/CompanyRepository');
const Exam = require('../models/Exam');
const Person = require('../models/Person');
class CompanyService {
  async getAllCompanies(options) {
    if (stryMutAct_9fa48("6164")) {
      {}
    } else {
      stryCov_9fa48("6164");
      try {
        if (stryMutAct_9fa48("6165")) {
          {}
        } else {
          stryCov_9fa48("6165");
          return await CompanyRepository.getAll(options);
        }
      } catch (error) {
        if (stryMutAct_9fa48("6166")) {
          {}
        } else {
          stryCov_9fa48("6166");
          throw error;
        }
      }
    }
  }
  async getCompanyById(id) {
    if (stryMutAct_9fa48("6167")) {
      {}
    } else {
      stryCov_9fa48("6167");
      try {
        if (stryMutAct_9fa48("6168")) {
          {}
        } else {
          stryCov_9fa48("6168");
          const company = await CompanyRepository.getCompany(id);
          if (stryMutAct_9fa48("6171") ? false : stryMutAct_9fa48("6170") ? true : stryMutAct_9fa48("6169") ? company : (stryCov_9fa48("6169", "6170", "6171"), !company)) {
            if (stryMutAct_9fa48("6172")) {
              {}
            } else {
              stryCov_9fa48("6172");
              throw new Error('Company not found');
            }
          }
          return company;
        }
      } catch (error) {
        if (stryMutAct_9fa48("6174")) {
          {}
        } else {
          stryCov_9fa48("6174");
          throw error;
        }
      }
    }
  }
  async getCompanyByName(name) {
    if (stryMutAct_9fa48("6175")) {
      {}
    } else {
      stryCov_9fa48("6175");
      try {
        if (stryMutAct_9fa48("6176")) {
          {}
        } else {
          stryCov_9fa48("6176");
          const company = await CompanyRepository.getCompanyByName(name);
          if (stryMutAct_9fa48("6179") ? false : stryMutAct_9fa48("6178") ? true : stryMutAct_9fa48("6177") ? company : (stryCov_9fa48("6177", "6178", "6179"), !company)) {
            if (stryMutAct_9fa48("6180")) {
              {}
            } else {
              stryCov_9fa48("6180");
              throw new Error('Company not found');
            }
          }
          return company;
        }
      } catch (error) {
        if (stryMutAct_9fa48("6182")) {
          {}
        } else {
          stryCov_9fa48("6182");
          throw error;
        }
      }
    }
  }
  async createCompany(data) {
    if (stryMutAct_9fa48("6183")) {
      {}
    } else {
      stryCov_9fa48("6183");
      try {
        if (stryMutAct_9fa48("6184")) {
          {}
        } else {
          stryCov_9fa48("6184");
          return await CompanyRepository.createCompany(data);
        }
      } catch (error) {
        if (stryMutAct_9fa48("6185")) {
          {}
        } else {
          stryCov_9fa48("6185");
          throw error;
        }
      }
    }
  }
  async updateCompany(companyId, data) {
    if (stryMutAct_9fa48("6186")) {
      {}
    } else {
      stryCov_9fa48("6186");
      try {
        if (stryMutAct_9fa48("6187")) {
          {}
        } else {
          stryCov_9fa48("6187");
          return await CompanyRepository.updateCompany(companyId, data);
        }
      } catch (error) {
        if (stryMutAct_9fa48("6188")) {
          {}
        } else {
          stryCov_9fa48("6188");
          throw error;
        }
      }
    }
  }
  async getAllCompaniesWithoutPagination() {
    if (stryMutAct_9fa48("6189")) {
      {}
    } else {
      stryCov_9fa48("6189");
      try {
        if (stryMutAct_9fa48("6190")) {
          {}
        } else {
          stryCov_9fa48("6190");
          return await CompanyRepository.getAllWithoutPagination();
        }
      } catch (error) {
        if (stryMutAct_9fa48("6191")) {
          {}
        } else {
          stryCov_9fa48("6191");
          throw error;
        }
      }
    }
  }
  async getCompanyByIdUserManager(id) {
    if (stryMutAct_9fa48("6192")) {
      {}
    } else {
      stryCov_9fa48("6192");
      try {
        if (stryMutAct_9fa48("6193")) {
          {}
        } else {
          stryCov_9fa48("6193");
          return await CompanyRepository.getCompanyByIdUserManager(id);
        }
      } catch (error) {
        if (stryMutAct_9fa48("6194")) {
          {}
        } else {
          stryCov_9fa48("6194");
          throw error;
        }
      }
    }
  }
  async getCompanyByUsagerId(id) {
    if (stryMutAct_9fa48("6195")) {
      {}
    } else {
      stryCov_9fa48("6195");
      try {
        if (stryMutAct_9fa48("6196")) {
          {}
        } else {
          stryCov_9fa48("6196");
          return await CompanyRepository.getCompanyInfosOfUsagerId(id);
        }
      } catch (error) {
        if (stryMutAct_9fa48("6197")) {
          {}
        } else {
          stryCov_9fa48("6197");
          throw error;
        }
      }
    }
  }
  async getCompaniesAndAdminsByInstitutionId(institutionId, page, limit, sort, order) {
    if (stryMutAct_9fa48("6198")) {
      {}
    } else {
      stryCov_9fa48("6198");
      try {
        if (stryMutAct_9fa48("6199")) {
          {}
        } else {
          stryCov_9fa48("6199");
          const companies = await CompanyRepository.getCompaniesAndAdminsByInstitutionId(institutionId);
          const totalCompanies = companies.length;
          return stryMutAct_9fa48("6200") ? {} : (stryCov_9fa48("6200"), {
            companies: stryMutAct_9fa48("6202") ? companies.sort((a, b) => {
              if (order === 'desc') {
                return b[sort] - a[sort];
              } else {
                return a[sort] - b[sort];
              }
            }) : stryMutAct_9fa48("6201") ? companies.slice((page - 1) * limit, page * limit) : (stryCov_9fa48("6201", "6202"), companies.slice(stryMutAct_9fa48("6203") ? (page - 1) / limit : (stryCov_9fa48("6203"), (stryMutAct_9fa48("6204") ? page + 1 : (stryCov_9fa48("6204"), page - 1)) * limit), stryMutAct_9fa48("6205") ? page / limit : (stryCov_9fa48("6205"), page * limit)).sort((a, b) => {
              if (stryMutAct_9fa48("6206")) {
                {}
              } else {
                stryCov_9fa48("6206");
                if (stryMutAct_9fa48("6209") ? order !== 'desc' : stryMutAct_9fa48("6208") ? false : stryMutAct_9fa48("6207") ? true : (stryCov_9fa48("6207", "6208", "6209"), order === 'desc')) {
                  if (stryMutAct_9fa48("6211")) {
                    {}
                  } else {
                    stryCov_9fa48("6211");
                    return stryMutAct_9fa48("6212") ? b[sort] + a[sort] : (stryCov_9fa48("6212"), b[sort] - a[sort]);
                  }
                } else {
                  if (stryMutAct_9fa48("6213")) {
                    {}
                  } else {
                    stryCov_9fa48("6213");
                    return stryMutAct_9fa48("6214") ? a[sort] + b[sort] : (stryCov_9fa48("6214"), a[sort] - b[sort]);
                  }
                }
              }
            })),
            totalCompanies: totalCompanies
          });
        }
      } catch (err) {
        if (stryMutAct_9fa48("6215")) {
          {}
        } else {
          stryCov_9fa48("6215");
          throw err;
        }
      }
    }
  }
  async getCompaniesAndAdminsByInstitutionIdWithPagination(options) {
    if (stryMutAct_9fa48("6216")) {
      {}
    } else {
      stryCov_9fa48("6216");
      try {
        if (stryMutAct_9fa48("6217")) {
          {}
        } else {
          stryCov_9fa48("6217");
          return await CompanyRepository.getCompaniesAndAdminsByInstitutionId2(options);
        }
      } catch (err) {
        if (stryMutAct_9fa48("6218")) {
          {}
        } else {
          stryCov_9fa48("6218");
          throw err;
        }
      }
    }
  }
}
module.exports = new CompanyService();