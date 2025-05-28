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
const ProgramRepository = require("../repositories/ProgramRepository");
const ProgramService = require("../services/ProgramService");
const logger = require("../logger");
const NoOpenProgramsFoundError = require("../exceptions/programs/NoOpenProgramsFoundError");
const OpenProgramsFetchFailedError = require("../exceptions/programs/OpenProgramsFetchFailedError");
const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const CriteriaEligibility = require("../models/CriteriaEligibility");
const User = require("../models/User");
const Usager = require("../models/Usager");
const PhaseProgram = require("../models/PhaseProgram");
const Program = require("../models/Program");
const handleErrorResponse = (res, error, lang = "fr") => {
  if (stryMutAct_9fa48("2049")) {
    {}
  } else {
    stryCov_9fa48("2049");
    const statusCode = stryMutAct_9fa48("2052") ? error.statusCode && 500 : stryMutAct_9fa48("2051") ? false : stryMutAct_9fa48("2050") ? true : (stryCov_9fa48("2050", "2051", "2052"), error.statusCode || 500);
    const message = stryMutAct_9fa48("2055") ? error.message && (lang === "fr" ? "Une erreur est survenue" : "An error occurred") : stryMutAct_9fa48("2054") ? false : stryMutAct_9fa48("2053") ? true : (stryCov_9fa48("2053", "2054", "2055"), error.message || ((stryMutAct_9fa48("2058") ? lang !== "fr" : stryMutAct_9fa48("2057") ? false : stryMutAct_9fa48("2056") ? true : (stryCov_9fa48("2056", "2057", "2058"), lang === "fr")) ? "Une erreur est survenue" : "An error occurred"));
    return res.status(statusCode).json(stryMutAct_9fa48("2062") ? {} : (stryCov_9fa48("2062"), {
      success: stryMutAct_9fa48("2063") ? true : (stryCov_9fa48("2063"), false),
      message
    }));
  }
};
class ProgramController {
  async listProgramsByInstitution(req, res, next) {
    if (stryMutAct_9fa48("2064")) {
      {}
    } else {
      stryCov_9fa48("2064");
      const options = stryMutAct_9fa48("2065") ? {} : (stryCov_9fa48("2065"), {
        page: stryMutAct_9fa48("2068") ? parseInt(req.query.page) && 1 : stryMutAct_9fa48("2067") ? false : stryMutAct_9fa48("2066") ? true : (stryCov_9fa48("2066", "2067", "2068"), parseInt(req.query.page) || 1),
        limit: stryMutAct_9fa48("2071") ? parseInt(req.query.limit) && 10 : stryMutAct_9fa48("2070") ? false : stryMutAct_9fa48("2069") ? true : (stryCov_9fa48("2069", "2070", "2071"), parseInt(req.query.limit) || 10),
        search: stryMutAct_9fa48("2074") ? req.query.search && "" : stryMutAct_9fa48("2073") ? false : stryMutAct_9fa48("2072") ? true : (stryCov_9fa48("2072", "2073", "2074"), req.query.search || ""),
        sortDirection: (stryMutAct_9fa48("2078") ? req.query.order !== "asc" : stryMutAct_9fa48("2077") ? false : stryMutAct_9fa48("2076") ? true : (stryCov_9fa48("2076", "2077", "2078"), req.query.order === "asc")) ? stryMutAct_9fa48("2080") ? +1 : (stryCov_9fa48("2080"), -1) : 1,
        sortBy: stryMutAct_9fa48("2083") ? req.query.sort && "createdAt" : stryMutAct_9fa48("2082") ? false : stryMutAct_9fa48("2081") ? true : (stryCov_9fa48("2081", "2082", "2083"), req.query.sort || "createdAt")
      });
      try {
        if (stryMutAct_9fa48("2085")) {
          {}
        } else {
          stryCov_9fa48("2085");
          const response = await ProgramService.listProgramsByInstitution(req.params.institutionId, options);
          const pagination = stryMutAct_9fa48("2086") ? {} : (stryCov_9fa48("2086"), {
            hasNextPage: response.pagination.hasNextPage,
            hasPrevPage: response.pagination.hasPrevPage,
            limit: response.pagination.limit,
            nextPage: response.pagination.nextPage,
            page: stryMutAct_9fa48("2087") ? response.pagination.page + 1 : (stryCov_9fa48("2087"), response.pagination.page - 1),
            pagingCounter: response.pagination.pagingCounter,
            prevPage: response.pagination.prevPage,
            totalDocs: response.pagination.totalDocs,
            totalPages: response.pagination.totalPages
          });
          res.status(200).json(stryMutAct_9fa48("2088") ? {} : (stryCov_9fa48("2088"), {
            programs: response.programs,
            pagination
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("2089")) {
          {}
        } else {
          stryCov_9fa48("2089");
          console.error("Error in controller:", error);
          res.status(500).json(stryMutAct_9fa48("2091") ? {} : (stryCov_9fa48("2091"), {
            message: "Internal Server Error"
          }));
        }
      }
    }
  }

  /**
   * Create a new program.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async create(req, res, next) {
    if (stryMutAct_9fa48("2093")) {
      {}
    } else {
      stryCov_9fa48("2093");
      try {
        if (stryMutAct_9fa48("2094")) {
          {}
        } else {
          stryCov_9fa48("2094");
          const {
            institutionId
          } = req.params;
          const payload = stryMutAct_9fa48("2095") ? {} : (stryCov_9fa48("2095"), {
            ...req.body,
            institutionId
          });

          // Convert imprintIds to array if it's a string
          if (stryMutAct_9fa48("2098") ? payload.imprintIds || !Array.isArray(payload.imprintIds) : stryMutAct_9fa48("2097") ? false : stryMutAct_9fa48("2096") ? true : (stryCov_9fa48("2096", "2097", "2098"), payload.imprintIds && (stryMutAct_9fa48("2099") ? Array.isArray(payload.imprintIds) : (stryCov_9fa48("2099"), !Array.isArray(payload.imprintIds))))) {
            if (stryMutAct_9fa48("2100")) {
              {}
            } else {
              stryCov_9fa48("2100");
              if (stryMutAct_9fa48("2103") ? typeof payload.imprintIds !== "string" : stryMutAct_9fa48("2102") ? false : stryMutAct_9fa48("2101") ? true : (stryCov_9fa48("2101", "2102", "2103"), typeof payload.imprintIds === "string")) {
                if (stryMutAct_9fa48("2105")) {
                  {}
                } else {
                  stryCov_9fa48("2105");
                  payload.imprintIds = stryMutAct_9fa48("2106") ? [] : (stryCov_9fa48("2106"), [payload.imprintIds]);
                }
              }
            }
          }

          // Handle uploaded files if they exist
          if (stryMutAct_9fa48("2108") ? false : stryMutAct_9fa48("2107") ? true : (stryCov_9fa48("2107", "2108"), req.files)) {
            if (stryMutAct_9fa48("2109")) {
              {}
            } else {
              stryCov_9fa48("2109");
              // Process logo file if uploaded
              if (stryMutAct_9fa48("2112") ? req.files.logoProgram || req.files.logoProgram.length > 0 : stryMutAct_9fa48("2111") ? false : stryMutAct_9fa48("2110") ? true : (stryCov_9fa48("2110", "2111", "2112"), req.files.logoProgram && (stryMutAct_9fa48("2115") ? req.files.logoProgram.length <= 0 : stryMutAct_9fa48("2114") ? req.files.logoProgram.length >= 0 : stryMutAct_9fa48("2113") ? true : (stryCov_9fa48("2113", "2114", "2115"), req.files.logoProgram.length > 0)))) {
                if (stryMutAct_9fa48("2116")) {
                  {}
                } else {
                  stryCov_9fa48("2116");
                  const logoFile = req.files.logoProgram[0];
                  // Store relative path to the logo file
                  payload.logoProgram = `/${logoFile.path.replace(/\\/g, "/")}`;
                }
              }

              // Process signature file if uploaded
              if (stryMutAct_9fa48("2121") ? req.files.coordinatorSignature || req.files.coordinatorSignature.length > 0 : stryMutAct_9fa48("2120") ? false : stryMutAct_9fa48("2119") ? true : (stryCov_9fa48("2119", "2120", "2121"), req.files.coordinatorSignature && (stryMutAct_9fa48("2124") ? req.files.coordinatorSignature.length <= 0 : stryMutAct_9fa48("2123") ? req.files.coordinatorSignature.length >= 0 : stryMutAct_9fa48("2122") ? true : (stryCov_9fa48("2122", "2123", "2124"), req.files.coordinatorSignature.length > 0)))) {
                if (stryMutAct_9fa48("2125")) {
                  {}
                } else {
                  stryCov_9fa48("2125");
                  const signatureFile = req.files.coordinatorSignature[0];
                  // Store relative path to the signature file
                  payload.coordinatorSignature = `/${signatureFile.path.replace(/\\/g, "/")}`;
                }
              }
            }
          }
          const program = await ProgramService.create(payload);
          res.status(200).json(stryMutAct_9fa48("2128") ? {} : (stryCov_9fa48("2128"), {
            message: "Program created successfully",
            program: stryMutAct_9fa48("2130") ? {} : (stryCov_9fa48("2130"), {
              id: program._id,
              name: program.name,
              status: program.status,
              createdAt: program.createdAt
            })
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("2131")) {
          {}
        } else {
          stryCov_9fa48("2131");
          logger.error(`Error creating program: ${error.message}`);
          if (stryMutAct_9fa48("2134") ? false : stryMutAct_9fa48("2133") ? true : (stryCov_9fa48("2133", "2134"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2135")) {
              {}
            } else {
              stryCov_9fa48("2135");
              res.status(error.status).json(stryMutAct_9fa48("2136") ? {} : (stryCov_9fa48("2136"), {
                code: error.code,
                message: error.getMessage(stryMutAct_9fa48("2139") ? req.lang && "fr" : stryMutAct_9fa48("2138") ? false : stryMutAct_9fa48("2137") ? true : (stryCov_9fa48("2137", "2138", "2139"), req.lang || "fr"))
              }));
            }
          } else {
            if (stryMutAct_9fa48("2141")) {
              {}
            } else {
              stryCov_9fa48("2141");
              res.status(500).json(stryMutAct_9fa48("2142") ? {} : (stryCov_9fa48("2142"), {
                code: "PROGRAM_CREATION_FAILED",
                message: stryMutAct_9fa48("2146") ? error.message && "Error creating program." : stryMutAct_9fa48("2145") ? false : stryMutAct_9fa48("2144") ? true : (stryCov_9fa48("2144", "2145", "2146"), error.message || "Error creating program.")
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Update an existing program.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async update(req, res, next) {
    if (stryMutAct_9fa48("2148")) {
      {}
    } else {
      stryCov_9fa48("2148");
      try {
        if (stryMutAct_9fa48("2149")) {
          {}
        } else {
          stryCov_9fa48("2149");
          const programId = req.params.id;
          const payload = req.body;

          // Convert imprintIds to array if it's a string
          if (stryMutAct_9fa48("2152") ? payload.imprintIds || !Array.isArray(payload.imprintIds) : stryMutAct_9fa48("2151") ? false : stryMutAct_9fa48("2150") ? true : (stryCov_9fa48("2150", "2151", "2152"), payload.imprintIds && (stryMutAct_9fa48("2153") ? Array.isArray(payload.imprintIds) : (stryCov_9fa48("2153"), !Array.isArray(payload.imprintIds))))) {
            if (stryMutAct_9fa48("2154")) {
              {}
            } else {
              stryCov_9fa48("2154");
              if (stryMutAct_9fa48("2157") ? typeof payload.imprintIds !== "string" : stryMutAct_9fa48("2156") ? false : stryMutAct_9fa48("2155") ? true : (stryCov_9fa48("2155", "2156", "2157"), typeof payload.imprintIds === "string")) {
                if (stryMutAct_9fa48("2159")) {
                  {}
                } else {
                  stryCov_9fa48("2159");
                  payload.imprintIds = stryMutAct_9fa48("2160") ? [] : (stryCov_9fa48("2160"), [payload.imprintIds]);
                }
              }
            }
          }

          // Handle uploaded files if they exist
          if (stryMutAct_9fa48("2162") ? false : stryMutAct_9fa48("2161") ? true : (stryCov_9fa48("2161", "2162"), req.files)) {
            if (stryMutAct_9fa48("2163")) {
              {}
            } else {
              stryCov_9fa48("2163");
              // Process logo file if uploaded
              if (stryMutAct_9fa48("2166") ? req.files.logoProgram || req.files.logoProgram.length > 0 : stryMutAct_9fa48("2165") ? false : stryMutAct_9fa48("2164") ? true : (stryCov_9fa48("2164", "2165", "2166"), req.files.logoProgram && (stryMutAct_9fa48("2169") ? req.files.logoProgram.length <= 0 : stryMutAct_9fa48("2168") ? req.files.logoProgram.length >= 0 : stryMutAct_9fa48("2167") ? true : (stryCov_9fa48("2167", "2168", "2169"), req.files.logoProgram.length > 0)))) {
                if (stryMutAct_9fa48("2170")) {
                  {}
                } else {
                  stryCov_9fa48("2170");
                  const logoFile = req.files.logoProgram[0];
                  // Store relative path to the logo file
                  payload.logoProgram = `/${logoFile.path.replace(/\\/g, "/")}`;
                }
              }

              // Process signature file if uploaded
              if (stryMutAct_9fa48("2175") ? req.files.coordinatorSignature || req.files.coordinatorSignature.length > 0 : stryMutAct_9fa48("2174") ? false : stryMutAct_9fa48("2173") ? true : (stryCov_9fa48("2173", "2174", "2175"), req.files.coordinatorSignature && (stryMutAct_9fa48("2178") ? req.files.coordinatorSignature.length <= 0 : stryMutAct_9fa48("2177") ? req.files.coordinatorSignature.length >= 0 : stryMutAct_9fa48("2176") ? true : (stryCov_9fa48("2176", "2177", "2178"), req.files.coordinatorSignature.length > 0)))) {
                if (stryMutAct_9fa48("2179")) {
                  {}
                } else {
                  stryCov_9fa48("2179");
                  const signatureFile = req.files.coordinatorSignature[0];
                  // Store relative path to the signature file
                  payload.coordinatorSignature = `/${signatureFile.path.replace(/\\/g, "/")}`;
                }
              }
            }
          }
          const updatedProgram = await ProgramService.update(programId, payload);
          res.status(200).json(stryMutAct_9fa48("2182") ? {} : (stryCov_9fa48("2182"), {
            message: "Program updated successfully",
            program: stryMutAct_9fa48("2184") ? {} : (stryCov_9fa48("2184"), {
              id: updatedProgram._id,
              name: updatedProgram.name,
              status: updatedProgram.status,
              updatedAt: updatedProgram.updatedAt
            })
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("2185")) {
          {}
        } else {
          stryCov_9fa48("2185");
          logger.error(`Error updating program: ${error.message}`);
          if (stryMutAct_9fa48("2188") ? false : stryMutAct_9fa48("2187") ? true : (stryCov_9fa48("2187", "2188"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2189")) {
              {}
            } else {
              stryCov_9fa48("2189");
              return res.status(error.status).json(stryMutAct_9fa48("2190") ? {} : (stryCov_9fa48("2190"), {
                code: error.code,
                message: error.getMessage(stryMutAct_9fa48("2193") ? req.lang && "en" : stryMutAct_9fa48("2192") ? false : stryMutAct_9fa48("2191") ? true : (stryCov_9fa48("2191", "2192", "2193"), req.lang || "en"))
              }));
            }
          }
          res.status(500).json(stryMutAct_9fa48("2195") ? {} : (stryCov_9fa48("2195"), {
            code: "PROGRAM_UPDATE_FAILED",
            message: stryMutAct_9fa48("2199") ? error.message && "Failed to update program" : stryMutAct_9fa48("2198") ? false : stryMutAct_9fa48("2197") ? true : (stryCov_9fa48("2197", "2198", "2199"), error.message || "Failed to update program")
          }));
        }
      }
    }
  }

  /**
   * List programs by institution without pagination.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async listWithoutPagination(req, res, next) {
    if (stryMutAct_9fa48("2201")) {
      {}
    } else {
      stryCov_9fa48("2201");
      try {
        if (stryMutAct_9fa48("2202")) {
          {}
        } else {
          stryCov_9fa48("2202");
          const institutionId = req.params.institutionId;
          const programs = await ProgramService.listProgramsByInstitutionWithoutPagination(institutionId);
          res.status(200).json(programs);
        }
      } catch (error) {
        if (stryMutAct_9fa48("2203")) {
          {}
        } else {
          stryCov_9fa48("2203");
          next(error);
        }
      }
    }
  }

  /**
   * List programs by institution with pagination.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async listWithPagination(req, res, next) {
    if (stryMutAct_9fa48("2204")) {
      {}
    } else {
      stryCov_9fa48("2204");
      try {
        if (stryMutAct_9fa48("2205")) {
          {}
        } else {
          stryCov_9fa48("2205");
          const institutionId = req.params.institutionId;
          const options = stryMutAct_9fa48("2206") ? {} : (stryCov_9fa48("2206"), {
            page: stryMutAct_9fa48("2209") ? parseInt(req.query.page) && 1 : stryMutAct_9fa48("2208") ? false : stryMutAct_9fa48("2207") ? true : (stryCov_9fa48("2207", "2208", "2209"), parseInt(req.query.page) || 1),
            limit: stryMutAct_9fa48("2212") ? parseInt(req.query.limit) && 10 : stryMutAct_9fa48("2211") ? false : stryMutAct_9fa48("2210") ? true : (stryCov_9fa48("2210", "2211", "2212"), parseInt(req.query.limit) || 10),
            search: stryMutAct_9fa48("2215") ? req.query.search && "" : stryMutAct_9fa48("2214") ? false : stryMutAct_9fa48("2213") ? true : (stryCov_9fa48("2213", "2214", "2215"), req.query.search || ""),
            sortDirection: (stryMutAct_9fa48("2219") ? req.query.order !== "asc" : stryMutAct_9fa48("2218") ? false : stryMutAct_9fa48("2217") ? true : (stryCov_9fa48("2217", "2218", "2219"), req.query.order === "asc")) ? stryMutAct_9fa48("2221") ? +1 : (stryCov_9fa48("2221"), -1) : 1,
            sortBy: stryMutAct_9fa48("2224") ? req.query.sort && "createdAt" : stryMutAct_9fa48("2223") ? false : stryMutAct_9fa48("2222") ? true : (stryCov_9fa48("2222", "2223", "2224"), req.query.sort || "createdAt")
          });
          const response = await ProgramService.listProgramsByInstitution(institutionId, options);
          const pagination = stryMutAct_9fa48("2226") ? {} : (stryCov_9fa48("2226"), {
            hasNextPage: response.hasNextPage,
            hasPrevPage: response.hasPrevPage,
            limit: response.limit,
            nextPage: response.nextPage,
            page: stryMutAct_9fa48("2227") ? response.page + 1 : (stryCov_9fa48("2227"), response.page - 1),
            pagingCounter: response.pagingCounter,
            prevPage: response.prevPage,
            totalDocs: response.totalDocs,
            totalPages: response.totalPages
          });
          res.status(200).json(stryMutAct_9fa48("2228") ? {} : (stryCov_9fa48("2228"), {
            programs: response.docs,
            pagination
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("2229")) {
          {}
        } else {
          stryCov_9fa48("2229");
          next(error);
        }
      }
    }
  }

  /**
   * Archive a program.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async archive(req, res, next) {
    if (stryMutAct_9fa48("2230")) {
      {}
    } else {
      stryCov_9fa48("2230");
      try {
        if (stryMutAct_9fa48("2231")) {
          {}
        } else {
          stryCov_9fa48("2231");
          const programId = req.params.id;
          const archivedProgram = await ProgramService.archiveProgram(programId);
          res.status(200).json(stryMutAct_9fa48("2232") ? {} : (stryCov_9fa48("2232"), {
            message: "Program archived successfully",
            archivedProgram
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("2234")) {
          {}
        } else {
          stryCov_9fa48("2234");
          next(error);
        }
      }
    }
  }

  /**
   * Get all programs.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async getAll(req, res, next) {
    if (stryMutAct_9fa48("2235")) {
      {}
    } else {
      stryCov_9fa48("2235");
      try {
        if (stryMutAct_9fa48("2236")) {
          {}
        } else {
          stryCov_9fa48("2236");
          const programs = await ProgramService.getAll();
          res.status(200).json(programs);
        }
      } catch (error) {
        if (stryMutAct_9fa48("2237")) {
          {}
        } else {
          stryCov_9fa48("2237");
          next(error);
        }
      }
    }
  }

  /**
   * Get comprehensive program details by ID.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async getProgramDetails(req, res) {
    if (stryMutAct_9fa48("2238")) {
      {}
    } else {
      stryCov_9fa48("2238");
      try {
        if (stryMutAct_9fa48("2239")) {
          {}
        } else {
          stryCov_9fa48("2239");
          const programId = req.params.id;
          const details = await ProgramService.getProgramCompleteDetails(programId);
          res.status(200).json(details);
        }
      } catch (error) {
        if (stryMutAct_9fa48("2240")) {
          {}
        } else {
          stryCov_9fa48("2240");
          res.status(400).json(stryMutAct_9fa48("2241") ? {} : (stryCov_9fa48("2241"), {
            message: error.message
          }));
        }
      }
    }
  }
  async getUserPrograms(req, res) {
    if (stryMutAct_9fa48("2242")) {
      {}
    } else {
      stryCov_9fa48("2242");
      try {
        if (stryMutAct_9fa48("2243")) {
          {}
        } else {
          stryCov_9fa48("2243");
          const {
            userId
          } = req.params;
          const programs = await ProgramService.getUserPrograms(userId);
          res.status(200).json(programs);
        }
      } catch (error) {
        if (stryMutAct_9fa48("2244")) {
          {}
        } else {
          stryCov_9fa48("2244");
          handleErrorResponse(res, error, req.lang);
        }
      }
    }
  }
  //done
  async countProgramsByStatus() {
    if (stryMutAct_9fa48("2245")) {
      {}
    } else {
      stryCov_9fa48("2245");
      try {
        if (stryMutAct_9fa48("2246")) {
          {}
        } else {
          stryCov_9fa48("2246");
          const statuses = Object.values(ProgramStatus);
          const statusCounts = {};
          for (const status of statuses) {
            if (stryMutAct_9fa48("2247")) {
              {}
            } else {
              stryCov_9fa48("2247");
              const count = await ProgramRepository.countByStatus(status);
              statusCounts[status] = count;
            }
          }
          return statusCounts;
        }
      } catch (error) {
        if (stryMutAct_9fa48("2248")) {
          {}
        } else {
          stryCov_9fa48("2248");
          throw error;
        }
      }
    }
  }
  async getProgramsAffiliatedByUsagerId(req, res) {
    if (stryMutAct_9fa48("2249")) {
      {}
    } else {
      stryCov_9fa48("2249");
      try {
        if (stryMutAct_9fa48("2250")) {
          {}
        } else {
          stryCov_9fa48("2250");
          const usagerId = req.params.usagerId;
          const response = await ProgramService.getProgramsAffiliatedByUsagerId(usagerId);
          res.status(200).json(response);
        }
      } catch (error) {
        if (stryMutAct_9fa48("2251")) {
          {}
        } else {
          stryCov_9fa48("2251");
          logger.error("Error in getProgramsAffiliatedByUsagerId controller:", error);
          if (stryMutAct_9fa48("2254") ? false : stryMutAct_9fa48("2253") ? true : (stryCov_9fa48("2253", "2254"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2255")) {
              {}
            } else {
              stryCov_9fa48("2255");
              res.status(error.status).json(stryMutAct_9fa48("2256") ? {} : (stryCov_9fa48("2256"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("2257")) {
              {}
            } else {
              stryCov_9fa48("2257");
              throw new GeneralInternalServerError();
            }
          }
          res.status(400).json(stryMutAct_9fa48("2258") ? {} : (stryCov_9fa48("2258"), {
            message: error.message
          }));
        }
      }
    }
  }

  /**
   * Add a user to a program
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @returns {Object} Updated program
   */
  async addUsagerToProgram(req, res) {
    if (stryMutAct_9fa48("2259")) {
      {}
    } else {
      stryCov_9fa48("2259");
      try {
        if (stryMutAct_9fa48("2260")) {
          {}
        } else {
          stryCov_9fa48("2260");
          const {
            programId,
            usagerId
          } = req.body;
          const updatedProgram = await ProgramService.addUsagerToProgram(programId, usagerId);
          return res.status(200).json(stryMutAct_9fa48("2261") ? {} : (stryCov_9fa48("2261"), {
            success: stryMutAct_9fa48("2262") ? false : (stryCov_9fa48("2262"), true),
            message: "Usager added to program successfully",
            data: updatedProgram
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("2264")) {
          {}
        } else {
          stryCov_9fa48("2264");
          logger.error(`Error in addUsagerToProgram: ${error.message}`);
          return res.status(500).json(stryMutAct_9fa48("2266") ? {} : (stryCov_9fa48("2266"), {
            success: stryMutAct_9fa48("2267") ? true : (stryCov_9fa48("2267"), false),
            message: stryMutAct_9fa48("2270") ? error.message && "Failed to add usager to program" : stryMutAct_9fa48("2269") ? false : stryMutAct_9fa48("2268") ? true : (stryCov_9fa48("2268", "2269", "2270"), error.message || "Failed to add usager to program")
          }));
        }
      }
    }
  }

  /**
   * Remove a user from a program
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @returns {Object} Updated program
   */
  async removeUsagerFromProgram(req, res) {
    if (stryMutAct_9fa48("2272")) {
      {}
    } else {
      stryCov_9fa48("2272");
      try {
        if (stryMutAct_9fa48("2273")) {
          {}
        } else {
          stryCov_9fa48("2273");
          const {
            programId,
            usagerId
          } = req.body;
          const updatedProgram = await ProgramService.removeUsagerFromProgram(programId, usagerId);
          return res.status(200).json(stryMutAct_9fa48("2274") ? {} : (stryCov_9fa48("2274"), {
            success: stryMutAct_9fa48("2275") ? false : (stryCov_9fa48("2275"), true),
            message: "Usager removed from program successfully",
            data: updatedProgram
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("2277")) {
          {}
        } else {
          stryCov_9fa48("2277");
          logger.error(`Error in removeUsagerFromProgram: ${error.message}`);
          return res.status(500).json(stryMutAct_9fa48("2279") ? {} : (stryCov_9fa48("2279"), {
            success: stryMutAct_9fa48("2280") ? true : (stryCov_9fa48("2280"), false),
            message: stryMutAct_9fa48("2283") ? error.message && "Failed to remove usager from program" : stryMutAct_9fa48("2282") ? false : stryMutAct_9fa48("2281") ? true : (stryCov_9fa48("2281", "2282", "2283"), error.message || "Failed to remove usager from program")
          }));
        }
      }
    }
  }

  /**
   * Get all programs with their associated users
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @returns {Object} List of programs with their users
   */
  async getProgramsWithUsagers(req, res) {
    if (stryMutAct_9fa48("2285")) {
      {}
    } else {
      stryCov_9fa48("2285");
      try {
        if (stryMutAct_9fa48("2286")) {
          {}
        } else {
          stryCov_9fa48("2286");
          const programs = await ProgramService.getProgramsWithUsagers();
          return res.status(200).json(stryMutAct_9fa48("2287") ? {} : (stryCov_9fa48("2287"), {
            success: stryMutAct_9fa48("2288") ? false : (stryCov_9fa48("2288"), true),
            data: programs
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("2289")) {
          {}
        } else {
          stryCov_9fa48("2289");
          logger.error(`Error in getProgramsWithUsagers: ${error.message}`);
          return res.status(500).json(stryMutAct_9fa48("2291") ? {} : (stryCov_9fa48("2291"), {
            success: stryMutAct_9fa48("2292") ? true : (stryCov_9fa48("2292"), false),
            message: stryMutAct_9fa48("2295") ? error.message && "Failed to get programs with usagers" : stryMutAct_9fa48("2294") ? false : stryMutAct_9fa48("2293") ? true : (stryCov_9fa48("2293", "2294", "2295"), error.message || "Failed to get programs with usagers")
          }));
        }
      }
    }
  }

  /**
   * Get all open programs with specific information
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getOpenPrograms(req, res) {
    if (stryMutAct_9fa48("2297")) {
      {}
    } else {
      stryCov_9fa48("2297");
      try {
        if (stryMutAct_9fa48("2298")) {
          {}
        } else {
          stryCov_9fa48("2298");
          const programs = await ProgramService.getOpenPrograms();
          return res.status(200).json(programs);
        }
      } catch (error) {
        if (stryMutAct_9fa48("2299")) {
          {}
        } else {
          stryCov_9fa48("2299");
          logger.error(`Error in getOpenPrograms controller: ${error.message}`);
          if (stryMutAct_9fa48("2303") ? error && typeof error === "object" || error instanceof CustomError : stryMutAct_9fa48("2302") ? false : stryMutAct_9fa48("2301") ? true : (stryCov_9fa48("2301", "2302", "2303"), (stryMutAct_9fa48("2305") ? error || typeof error === "object" : stryMutAct_9fa48("2304") ? true : (stryCov_9fa48("2304", "2305"), error && (stryMutAct_9fa48("2307") ? typeof error !== "object" : stryMutAct_9fa48("2306") ? true : (stryCov_9fa48("2306", "2307"), typeof error === "object")))) && error instanceof CustomError)) {
            if (stryMutAct_9fa48("2309")) {
              {}
            } else {
              stryCov_9fa48("2309");
              return res.status(error.status).json(stryMutAct_9fa48("2310") ? {} : (stryCov_9fa48("2310"), {
                code: error.code,
                message: error.getMessage(stryMutAct_9fa48("2313") ? req.lang && "fr" : stryMutAct_9fa48("2312") ? false : stryMutAct_9fa48("2311") ? true : (stryCov_9fa48("2311", "2312", "2313"), req.lang || "fr"))
              }));
            }
          }
          return res.status(500).json(stryMutAct_9fa48("2315") ? {} : (stryCov_9fa48("2315"), {
            code: "SERVER_INTERNAL_ERROR",
            message: stryMutAct_9fa48("2319") ? error.message && "Failed to get programs open" : stryMutAct_9fa48("2318") ? false : stryMutAct_9fa48("2317") ? true : (stryCov_9fa48("2317", "2318", "2319"), error.message || "Failed to get programs open")
          }));
        }
      }
    }
  }

  /**
   * Get eligibility criteria for a program
   *
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @returns {Object} Response with eligibility criteria and their match with user data
   */
  async getEligibilityCriteria(req, res) {
    if (stryMutAct_9fa48("2321")) {
      {}
    } else {
      stryCov_9fa48("2321");
      try {
        if (stryMutAct_9fa48("2322")) {
          {}
        } else {
          stryCov_9fa48("2322");
          const {
            programId
          } = req.params;
          const {
            userId
          } = req.query;

          // Check if program exists
          const program = await Program.findById(programId);
          if (stryMutAct_9fa48("2325") ? false : stryMutAct_9fa48("2324") ? true : stryMutAct_9fa48("2323") ? program : (stryCov_9fa48("2323", "2324", "2325"), !program)) {
            if (stryMutAct_9fa48("2326")) {
              {}
            } else {
              stryCov_9fa48("2326");
              return res.status(404).json(stryMutAct_9fa48("2327") ? {} : (stryCov_9fa48("2327"), {
                success: stryMutAct_9fa48("2328") ? true : (stryCov_9fa48("2328"), false),
                message: "Program not found"
              }));
            }
          }

          // Get active eligibility criteria for this program
          const eligibilityCriteria = await CriteriaEligibility.find(stryMutAct_9fa48("2330") ? {} : (stryCov_9fa48("2330"), {
            programId,
            isActive: stryMutAct_9fa48("2331") ? false : (stryCov_9fa48("2331"), true)
          })).populate("standardFieldId");
          if (stryMutAct_9fa48("2335") ? !eligibilityCriteria && eligibilityCriteria.length === 0 : stryMutAct_9fa48("2334") ? false : stryMutAct_9fa48("2333") ? true : (stryCov_9fa48("2333", "2334", "2335"), (stryMutAct_9fa48("2336") ? eligibilityCriteria : (stryCov_9fa48("2336"), !eligibilityCriteria)) || (stryMutAct_9fa48("2338") ? eligibilityCriteria.length !== 0 : stryMutAct_9fa48("2337") ? false : (stryCov_9fa48("2337", "2338"), eligibilityCriteria.length === 0)))) {
            if (stryMutAct_9fa48("2339")) {
              {}
            } else {
              stryCov_9fa48("2339");
              return res.status(200).json(stryMutAct_9fa48("2340") ? {} : (stryCov_9fa48("2340"), {
                success: stryMutAct_9fa48("2341") ? false : (stryCov_9fa48("2341"), true),
                message: "No eligibility criteria defined for this program",
                criteria: stryMutAct_9fa48("2343") ? ["Stryker was here"] : (stryCov_9fa48("2343"), [])
              }));
            }
          }

          // If userId is provided, get user information
          let userFields = {};
          if (stryMutAct_9fa48("2345") ? false : stryMutAct_9fa48("2344") ? true : (stryCov_9fa48("2344", "2345"), userId)) {
            if (stryMutAct_9fa48("2346")) {
              {}
            } else {
              stryCov_9fa48("2346");
              const user = await User.findById(userId);
              const usager = await Usager.findOne(stryMutAct_9fa48("2347") ? {} : (stryCov_9fa48("2347"), {
                user_id: userId
              }));
              if (stryMutAct_9fa48("2350") ? user || usager : stryMutAct_9fa48("2349") ? false : stryMutAct_9fa48("2348") ? true : (stryCov_9fa48("2348", "2349", "2350"), user && usager)) {
                if (stryMutAct_9fa48("2351")) {
                  {}
                } else {
                  stryCov_9fa48("2351");
                  userFields = stryMutAct_9fa48("2352") ? {} : (stryCov_9fa48("2352"), {
                    ...user.toObject(),
                    ...usager.toObject()
                  });

                  // Remove sensitive fields
                  delete userFields.password;
                  delete userFields.salt;
                  delete userFields.resetToken;
                  delete userFields.resetTokenExpiration;
                  delete userFields.validationToken;
                  delete userFields.validationExpirationToken;
                }
              }
            }
          }

          // Transform criteria for frontend
          const formattedCriteria = eligibilityCriteria.map(criterion => {
            if (stryMutAct_9fa48("2353")) {
              {}
            } else {
              stryCov_9fa48("2353");
              const standardField = criterion.standardFieldId;
              const fieldName = standardField.name;

              // Check if value is available in user data
              const userValue = userFields[fieldName];
              const hasUserValue = stryMutAct_9fa48("2356") ? userValue !== undefined || userValue !== null : stryMutAct_9fa48("2355") ? false : stryMutAct_9fa48("2354") ? true : (stryCov_9fa48("2354", "2355", "2356"), (stryMutAct_9fa48("2358") ? userValue === undefined : stryMutAct_9fa48("2357") ? true : (stryCov_9fa48("2357", "2358"), userValue !== undefined)) && (stryMutAct_9fa48("2360") ? userValue === null : stryMutAct_9fa48("2359") ? true : (stryCov_9fa48("2359", "2360"), userValue !== null)));
              return stryMutAct_9fa48("2361") ? {} : (stryCov_9fa48("2361"), {
                id: criterion._id,
                fieldId: standardField._id,
                fieldName: fieldName,
                displayName: stryMutAct_9fa48("2364") ? criterion.name && standardField.name : stryMutAct_9fa48("2363") ? false : stryMutAct_9fa48("2362") ? true : (stryCov_9fa48("2362", "2363", "2364"), criterion.name || standardField.name),
                description: stryMutAct_9fa48("2367") ? criterion.description && standardField.description : stryMutAct_9fa48("2366") ? false : stryMutAct_9fa48("2365") ? true : (stryCov_9fa48("2365", "2366", "2367"), criterion.description || standardField.description),
                type: standardField.type,
                options: standardField.options,
                validationRules: criterion.validationRules,
                userValue: hasUserValue ? userValue : null,
                isPreFilled: hasUserValue
              });
            }
          });
          return res.status(200).json(stryMutAct_9fa48("2368") ? {} : (stryCov_9fa48("2368"), {
            success: stryMutAct_9fa48("2369") ? false : (stryCov_9fa48("2369"), true),
            criteria: formattedCriteria
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("2370")) {
          {}
        } else {
          stryCov_9fa48("2370");
          return res.status(500).json(stryMutAct_9fa48("2371") ? {} : (stryCov_9fa48("2371"), {
            success: stryMutAct_9fa48("2372") ? true : (stryCov_9fa48("2372"), false),
            message: "An error occurred while retrieving eligibility criteria",
            error: error.message
          }));
        }
      }
    }
  }

  /**
   * Get all phases and steps of a program
   *
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @returns {Object} Program phases and steps
   */
  async getProgramPhases(req, res) {
    if (stryMutAct_9fa48("2374")) {
      {}
    } else {
      stryCov_9fa48("2374");
      try {
        if (stryMutAct_9fa48("2375")) {
          {}
        } else {
          stryCov_9fa48("2375");
          const {
            programId
          } = req.params;

          // Check if program exists
          const program = await Program.findById(programId);
          if (stryMutAct_9fa48("2378") ? false : stryMutAct_9fa48("2377") ? true : stryMutAct_9fa48("2376") ? program : (stryCov_9fa48("2376", "2377", "2378"), !program)) {
            if (stryMutAct_9fa48("2379")) {
              {}
            } else {
              stryCov_9fa48("2379");
              return res.status(404).json(stryMutAct_9fa48("2380") ? {} : (stryCov_9fa48("2380"), {
                success: stryMutAct_9fa48("2381") ? true : (stryCov_9fa48("2381"), false),
                message: "Program not found"
              }));
            }
          }

          // Get all program phases, sorted by order
          const phases = await (stryMutAct_9fa48("2383") ? PhaseProgram.find({
            programId
          }).populate("phaseId").populate("steps.stepId") : (stryCov_9fa48("2383"), PhaseProgram.find(stryMutAct_9fa48("2384") ? {} : (stryCov_9fa48("2384"), {
            programId
          })).sort(stryMutAct_9fa48("2385") ? {} : (stryCov_9fa48("2385"), {
            order: 1
          })).populate("phaseId").populate("steps.stepId")));
          if (stryMutAct_9fa48("2390") ? !phases && phases.length === 0 : stryMutAct_9fa48("2389") ? false : stryMutAct_9fa48("2388") ? true : (stryCov_9fa48("2388", "2389", "2390"), (stryMutAct_9fa48("2391") ? phases : (stryCov_9fa48("2391"), !phases)) || (stryMutAct_9fa48("2393") ? phases.length !== 0 : stryMutAct_9fa48("2392") ? false : (stryCov_9fa48("2392", "2393"), phases.length === 0)))) {
            if (stryMutAct_9fa48("2394")) {
              {}
            } else {
              stryCov_9fa48("2394");
              return res.status(200).json(stryMutAct_9fa48("2395") ? {} : (stryCov_9fa48("2395"), {
                success: stryMutAct_9fa48("2396") ? false : (stryCov_9fa48("2396"), true),
                message: "No phases defined for this program",
                phases: stryMutAct_9fa48("2398") ? ["Stryker was here"] : (stryCov_9fa48("2398"), [])
              }));
            }
          }

          // Format response for frontend
          const formattedPhases = phases.map(phase => {
            if (stryMutAct_9fa48("2399")) {
              {}
            } else {
              stryCov_9fa48("2399");
              return stryMutAct_9fa48("2400") ? {} : (stryCov_9fa48("2400"), {
                id: phase._id,
                phaseId: phase.phaseId._id,
                phaseName: stryMutAct_9fa48("2403") ? phase.phaseId.name && "Unnamed Phase" : stryMutAct_9fa48("2402") ? false : stryMutAct_9fa48("2401") ? true : (stryCov_9fa48("2401", "2402", "2403"), phase.phaseId.name || "Unnamed Phase"),
                description: stryMutAct_9fa48("2407") ? phase.phaseId.description && "" : stryMutAct_9fa48("2406") ? false : stryMutAct_9fa48("2405") ? true : (stryCov_9fa48("2405", "2406", "2407"), phase.phaseId.description || ""),
                startDate: phase.startDate,
                endDate: phase.endDate,
                status: phase.status,
                order: phase.order,
                steps: phase.steps.map(stryMutAct_9fa48("2409") ? () => undefined : (stryCov_9fa48("2409"), step => stryMutAct_9fa48("2410") ? {} : (stryCov_9fa48("2410"), {
                  stepId: step.stepId._id,
                  stepName: stryMutAct_9fa48("2413") ? step.stepId.name && "Unnamed Step" : stryMutAct_9fa48("2412") ? false : stryMutAct_9fa48("2411") ? true : (stryCov_9fa48("2411", "2412", "2413"), step.stepId.name || "Unnamed Step"),
                  description: stryMutAct_9fa48("2417") ? (step.description || step.stepId.description) && "" : stryMutAct_9fa48("2416") ? false : stryMutAct_9fa48("2415") ? true : (stryCov_9fa48("2415", "2416", "2417"), (stryMutAct_9fa48("2419") ? step.description && step.stepId.description : stryMutAct_9fa48("2418") ? false : (stryCov_9fa48("2418", "2419"), step.description || step.stepId.description)) || ""),
                  startDate: step.startDate,
                  endDate: step.endDate,
                  status: step.status
                })))
              });
            }
          });
          return res.status(200).json(stryMutAct_9fa48("2421") ? {} : (stryCov_9fa48("2421"), {
            success: stryMutAct_9fa48("2422") ? false : (stryCov_9fa48("2422"), true),
            phases: formattedPhases
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("2423")) {
          {}
        } else {
          stryCov_9fa48("2423");
          logger.error(`Error retrieving program phases: ${error.message}`, stryMutAct_9fa48("2425") ? {} : (stryCov_9fa48("2425"), {
            error
          }));
          return res.status(500).json(stryMutAct_9fa48("2426") ? {} : (stryCov_9fa48("2426"), {
            success: stryMutAct_9fa48("2427") ? true : (stryCov_9fa48("2427"), false),
            message: "An error occurred while retrieving program phases",
            error: error.message
          }));
        }
      }
    }
  }

  /**
   * List programs by institution with the new pagination method that includes participant count.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async listProgramsWithParticipantCount(req, res, next) {
    if (stryMutAct_9fa48("2429")) {
      {}
    } else {
      stryCov_9fa48("2429");
      try {
        if (stryMutAct_9fa48("2430")) {
          {}
        } else {
          stryCov_9fa48("2430");
          const institutionId = req.params.institutionId;
          const options = stryMutAct_9fa48("2431") ? {} : (stryCov_9fa48("2431"), {
            page: stryMutAct_9fa48("2434") ? parseInt(req.query.page) && 1 : stryMutAct_9fa48("2433") ? false : stryMutAct_9fa48("2432") ? true : (stryCov_9fa48("2432", "2433", "2434"), parseInt(req.query.page) || 1),
            limit: stryMutAct_9fa48("2437") ? parseInt(req.query.limit) && 10 : stryMutAct_9fa48("2436") ? false : stryMutAct_9fa48("2435") ? true : (stryCov_9fa48("2435", "2436", "2437"), parseInt(req.query.limit) || 10),
            search: stryMutAct_9fa48("2440") ? req.query.search && "" : stryMutAct_9fa48("2439") ? false : stryMutAct_9fa48("2438") ? true : (stryCov_9fa48("2438", "2439", "2440"), req.query.search || ""),
            sortDirection: (stryMutAct_9fa48("2444") ? req.query.order !== "asc" : stryMutAct_9fa48("2443") ? false : stryMutAct_9fa48("2442") ? true : (stryCov_9fa48("2442", "2443", "2444"), req.query.order === "asc")) ? 1 : stryMutAct_9fa48("2446") ? +1 : (stryCov_9fa48("2446"), -1),
            sortBy: stryMutAct_9fa48("2449") ? req.query.sort && "createdAt" : stryMutAct_9fa48("2448") ? false : stryMutAct_9fa48("2447") ? true : (stryCov_9fa48("2447", "2448", "2449"), req.query.sort || "createdAt")
          });
          const response = await ProgramService.listProgramsByInstitutionWithPagination(institutionId, options);
          res.status(200).json(response);
        }
      } catch (error) {
        if (stryMutAct_9fa48("2451")) {
          {}
        } else {
          stryCov_9fa48("2451");
          next(error);
        }
      }
    }
  }

  /**
   * Get candidatures of a user for a program
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getUserCandidatures(req, res) {
    if (stryMutAct_9fa48("2452")) {
      {}
    } else {
      stryCov_9fa48("2452");
      try {
        if (stryMutAct_9fa48("2453")) {
          {}
        } else {
          stryCov_9fa48("2453");
          const {
            programId,
            usagerId
          } = req.params;
          const candidatures = await ProgramService.getUserCandidatures(programId, usagerId);
          res.status(200).json(stryMutAct_9fa48("2454") ? {} : (stryCov_9fa48("2454"), {
            candidatures
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("2455")) {
          {}
        } else {
          stryCov_9fa48("2455");
          logger.error("Error fetching user candidatures:", error);
          res.status(500).json(stryMutAct_9fa48("2457") ? {} : (stryCov_9fa48("2457"), {
            message: "Erreur lors de la récupération des candidatures",
            error: error.message
          }));
        }
      }
    }
  }

  /**
   * Get all candidatures of a user across all programs
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllUserCandidatures(req, res) {
    if (stryMutAct_9fa48("2459")) {
      {}
    } else {
      stryCov_9fa48("2459");
      try {
        if (stryMutAct_9fa48("2460")) {
          {}
        } else {
          stryCov_9fa48("2460");
          const {
            usagerId
          } = req.params;
          const candidatures = await ProgramService.getAllUserCandidatures(usagerId);
          res.status(200).json(stryMutAct_9fa48("2461") ? {} : (stryCov_9fa48("2461"), {
            candidatures
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("2462")) {
          {}
        } else {
          stryCov_9fa48("2462");
          logger.error("Error fetching all user candidatures:", error);

          // Handle specific error types
          if (stryMutAct_9fa48("2465") ? false : stryMutAct_9fa48("2464") ? true : (stryCov_9fa48("2464", "2465"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2466")) {
              {}
            } else {
              stryCov_9fa48("2466");
              return res.status(error.status).json(stryMutAct_9fa48("2467") ? {} : (stryCov_9fa48("2467"), {
                code: error.code,
                message: error.getMessage(stryMutAct_9fa48("2470") ? req.lang && "fr" : stryMutAct_9fa48("2469") ? false : stryMutAct_9fa48("2468") ? true : (stryCov_9fa48("2468", "2469", "2470"), req.lang || "fr"))
              }));
            }
          }

          // Default error response
          res.status(500).json(stryMutAct_9fa48("2472") ? {} : (stryCov_9fa48("2472"), {
            message: "Erreur lors de la récupération des candidatures",
            error: error.message
          }));
        }
      }
    }
  }

  /**
   * Get detailed information about a specific candidature (application)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getCandidatureDetail(req, res) {
    if (stryMutAct_9fa48("2474")) {
      {}
    } else {
      stryCov_9fa48("2474");
      try {
        if (stryMutAct_9fa48("2475")) {
          {}
        } else {
          stryCov_9fa48("2475");
          const {
            programProjectId
          } = req.params;
          const candidatureDetail = await ProgramService.getCandidatureDetail(programProjectId);
          res.status(200).json(stryMutAct_9fa48("2476") ? {} : (stryCov_9fa48("2476"), {
            candidatureDetail
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("2477")) {
          {}
        } else {
          stryCov_9fa48("2477");
          logger.error("Error fetching candidature details:", error);

          // Handle specific error types
          if (stryMutAct_9fa48("2480") ? false : stryMutAct_9fa48("2479") ? true : (stryCov_9fa48("2479", "2480"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2481")) {
              {}
            } else {
              stryCov_9fa48("2481");
              return res.status(error.status).json(stryMutAct_9fa48("2482") ? {} : (stryCov_9fa48("2482"), {
                code: error.code,
                message: error.getMessage(stryMutAct_9fa48("2485") ? req.lang && "fr" : stryMutAct_9fa48("2484") ? false : stryMutAct_9fa48("2483") ? true : (stryCov_9fa48("2483", "2484", "2485"), req.lang || "fr"))
              }));
            }
          }

          // Default error response
          res.status(500).json(stryMutAct_9fa48("2487") ? {} : (stryCov_9fa48("2487"), {
            message: "Erreur lors de la récupération des détails de la candidature",
            error: error.message
          }));
        }
      }
    }
  }

  /**
   * @route GET /active-count/:institutionId
   * @desc Get count of active programs for an institution
   * @access Private
   */
  async getActiveProgramsCount(req, res) {
    if (stryMutAct_9fa48("2489")) {
      {}
    } else {
      stryCov_9fa48("2489");
      try {
        if (stryMutAct_9fa48("2490")) {
          {}
        } else {
          stryCov_9fa48("2490");
          const {
            institutionId
          } = req.params;
          if (stryMutAct_9fa48("2493") ? false : stryMutAct_9fa48("2492") ? true : stryMutAct_9fa48("2491") ? institutionId : (stryCov_9fa48("2491", "2492", "2493"), !institutionId)) {
            if (stryMutAct_9fa48("2494")) {
              {}
            } else {
              stryCov_9fa48("2494");
              return res.status(400).json(stryMutAct_9fa48("2495") ? {} : (stryCov_9fa48("2495"), {
                success: stryMutAct_9fa48("2496") ? true : (stryCov_9fa48("2496"), false),
                code: "MISSING_INSTITUTION_ID",
                message: "Institution ID is required"
              }));
            }
          }
          logger.info(`Request to get active programs count for institution: ${institutionId}`);
          const activeCount = await ProgramService.getActivePrograms(institutionId);
          logger.info(`Successfully retrieved active programs count: ${activeCount}`);
          return res.status(200).json(stryMutAct_9fa48("2501") ? {} : (stryCov_9fa48("2501"), {
            success: stryMutAct_9fa48("2502") ? false : (stryCov_9fa48("2502"), true),
            data: stryMutAct_9fa48("2503") ? {} : (stryCov_9fa48("2503"), {
              count: activeCount,
              institutionId
            }),
            message: `Retrieved active programs count for institution ID: ${institutionId}`
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("2505")) {
          {}
        } else {
          stryCov_9fa48("2505");
          logger.error(`Error in getActiveProgramsCount: ${error.stack}`);
          if (stryMutAct_9fa48("2508") ? false : stryMutAct_9fa48("2507") ? true : (stryCov_9fa48("2507", "2508"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2509")) {
              {}
            } else {
              stryCov_9fa48("2509");
              return res.status(error.status).json(stryMutAct_9fa48("2510") ? {} : (stryCov_9fa48("2510"), {
                success: stryMutAct_9fa48("2511") ? true : (stryCov_9fa48("2511"), false),
                code: error.code,
                message: error.getMessage(stryMutAct_9fa48("2514") ? req.lang && "fr" : stryMutAct_9fa48("2513") ? false : stryMutAct_9fa48("2512") ? true : (stryCov_9fa48("2512", "2513", "2514"), req.lang || "fr"))
              }));
            }
          } else {
            if (stryMutAct_9fa48("2516")) {
              {}
            } else {
              stryCov_9fa48("2516");
              const internalError = new GeneralInternalServerError();
              return res.status(internalError.status).json(stryMutAct_9fa48("2517") ? {} : (stryCov_9fa48("2517"), {
                success: stryMutAct_9fa48("2518") ? true : (stryCov_9fa48("2518"), false),
                code: internalError.code,
                message: internalError.getMessage(stryMutAct_9fa48("2521") ? req.lang && "fr" : stryMutAct_9fa48("2520") ? false : stryMutAct_9fa48("2519") ? true : (stryCov_9fa48("2519", "2520", "2521"), req.lang || "fr"))
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get important variables for a program and user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getImportantVariables(req, res) {
    if (stryMutAct_9fa48("2523")) {
      {}
    } else {
      stryCov_9fa48("2523");
      try {
        if (stryMutAct_9fa48("2524")) {
          {}
        } else {
          stryCov_9fa48("2524");
          const {
            programId,
            usagerId
          } = req.params;
          if (stryMutAct_9fa48("2527") ? !programId && !usagerId : stryMutAct_9fa48("2526") ? false : stryMutAct_9fa48("2525") ? true : (stryCov_9fa48("2525", "2526", "2527"), (stryMutAct_9fa48("2528") ? programId : (stryCov_9fa48("2528"), !programId)) || (stryMutAct_9fa48("2529") ? usagerId : (stryCov_9fa48("2529"), !usagerId)))) {
            if (stryMutAct_9fa48("2530")) {
              {}
            } else {
              stryCov_9fa48("2530");
              return res.status(400).json(stryMutAct_9fa48("2531") ? {} : (stryCov_9fa48("2531"), {
                success: stryMutAct_9fa48("2532") ? true : (stryCov_9fa48("2532"), false),
                code: "MISSING_PARAMETERS",
                message: "Program ID and User ID are required"
              }));
            }
          }
          logger.info(`Request to get important variables for program: ${programId}, user: ${usagerId}`);
          const importantVariables = await ProgramService.getImportantVariables(programId, usagerId);
          logger.info(`Successfully retrieved important variables`);
          return res.status(200).json(stryMutAct_9fa48("2537") ? {} : (stryCov_9fa48("2537"), {
            success: stryMutAct_9fa48("2538") ? false : (stryCov_9fa48("2538"), true),
            data: importantVariables,
            message: `Retrieved important variables for program ID: ${programId} and user ID: ${usagerId}`
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("2540")) {
          {}
        } else {
          stryCov_9fa48("2540");
          logger.error(`Error in getImportantVariables: ${error.stack}`);
          if (stryMutAct_9fa48("2543") ? false : stryMutAct_9fa48("2542") ? true : (stryCov_9fa48("2542", "2543"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2544")) {
              {}
            } else {
              stryCov_9fa48("2544");
              return res.status(error.status).json(stryMutAct_9fa48("2545") ? {} : (stryCov_9fa48("2545"), {
                success: stryMutAct_9fa48("2546") ? true : (stryCov_9fa48("2546"), false),
                code: error.code,
                message: error.getMessage(stryMutAct_9fa48("2549") ? req.lang && "fr" : stryMutAct_9fa48("2548") ? false : stryMutAct_9fa48("2547") ? true : (stryCov_9fa48("2547", "2548", "2549"), req.lang || "fr"))
              }));
            }
          } else {
            if (stryMutAct_9fa48("2551")) {
              {}
            } else {
              stryCov_9fa48("2551");
              const internalError = new GeneralInternalServerError();
              return res.status(internalError.status).json(stryMutAct_9fa48("2552") ? {} : (stryCov_9fa48("2552"), {
                success: stryMutAct_9fa48("2553") ? true : (stryCov_9fa48("2553"), false),
                code: internalError.code,
                message: internalError.getMessage(stryMutAct_9fa48("2556") ? req.lang && "fr" : stryMutAct_9fa48("2555") ? false : stryMutAct_9fa48("2554") ? true : (stryCov_9fa48("2554", "2555", "2556"), req.lang || "fr"))
              }));
            }
          }
        }
      }
    }
  }
}
module.exports = new ProgramController();