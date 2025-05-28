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
const programSetupService = require("../services/ProgramSetupService");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");
const ImprintNotFoundError = require("../exceptions/imprints/ImprintNotFoundError");

/**
 * Controller for program setup
 * Handles requests for program creation and configuration
 */
class ProgramSetupController {
  /**
   * Handles creation of program general information (Step 1)
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async createGeneralInformation(req, res) {
    if (stryMutAct_9fa48("1868")) {
      {}
    } else {
      stryCov_9fa48("1868");
      try {
        if (stryMutAct_9fa48("1869")) {
          {}
        } else {
          stryCov_9fa48("1869");
          logger.info("Request received for creating program general information");

          // Process uploaded files
          const payload = stryMutAct_9fa48("1871") ? {} : (stryCov_9fa48("1871"), {
            ...req.body
          });

          // Handle uploaded files if they exist
          if (stryMutAct_9fa48("1873") ? false : stryMutAct_9fa48("1872") ? true : (stryCov_9fa48("1872", "1873"), req.files)) {
            if (stryMutAct_9fa48("1874")) {
              {}
            } else {
              stryCov_9fa48("1874");
              // Process logo file if uploaded
              if (stryMutAct_9fa48("1877") ? req.files.logoProgram || req.files.logoProgram.length > 0 : stryMutAct_9fa48("1876") ? false : stryMutAct_9fa48("1875") ? true : (stryCov_9fa48("1875", "1876", "1877"), req.files.logoProgram && (stryMutAct_9fa48("1880") ? req.files.logoProgram.length <= 0 : stryMutAct_9fa48("1879") ? req.files.logoProgram.length >= 0 : stryMutAct_9fa48("1878") ? true : (stryCov_9fa48("1878", "1879", "1880"), req.files.logoProgram.length > 0)))) {
                if (stryMutAct_9fa48("1881")) {
                  {}
                } else {
                  stryCov_9fa48("1881");
                  const logoFile = req.files.logoProgram[0];
                  // Store relative path to the logo file
                  payload.logoProgram = `/${logoFile.path.replace(/\\/g, "/")}`;
                }
              }

              // Process signature file if uploaded
              if (stryMutAct_9fa48("1886") ? req.files.coordinatorSignature || req.files.coordinatorSignature.length > 0 : stryMutAct_9fa48("1885") ? false : stryMutAct_9fa48("1884") ? true : (stryCov_9fa48("1884", "1885", "1886"), req.files.coordinatorSignature && (stryMutAct_9fa48("1889") ? req.files.coordinatorSignature.length <= 0 : stryMutAct_9fa48("1888") ? req.files.coordinatorSignature.length >= 0 : stryMutAct_9fa48("1887") ? true : (stryCov_9fa48("1887", "1888", "1889"), req.files.coordinatorSignature.length > 0)))) {
                if (stryMutAct_9fa48("1890")) {
                  {}
                } else {
                  stryCov_9fa48("1890");
                  const signatureFile = req.files.coordinatorSignature[0];
                  // Store relative path to the signature file
                  payload.coordinatorSignature = `/${signatureFile.path.replace(/\\/g, "/")}`;
                }
              }
            }
          }

          // Call service
          const program = await programSetupService.createGeneralInformation(payload);

          // Return response
          return res.status(201).json(stryMutAct_9fa48("1893") ? {} : (stryCov_9fa48("1893"), {
            status: stryMutAct_9fa48("1894") ? false : (stryCov_9fa48("1894"), true),
            message: "Program general information created successfully",
            data: program
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1896")) {
          {}
        } else {
          stryCov_9fa48("1896");
          logger.error(`Error creating general information: ${error.message}`);

          // Handle ImprintNotFoundError specifically
          if (stryMutAct_9fa48("1899") ? false : stryMutAct_9fa48("1898") ? true : (stryCov_9fa48("1898", "1899"), error instanceof ImprintNotFoundError)) {
            if (stryMutAct_9fa48("1900")) {
              {}
            } else {
              stryCov_9fa48("1900");
              return res.status(404).json(stryMutAct_9fa48("1901") ? {} : (stryCov_9fa48("1901"), {
                status: stryMutAct_9fa48("1902") ? true : (stryCov_9fa48("1902"), false),
                message: "One or more selected imprints do not exist",
                error: error.getMessage((stryMutAct_9fa48("1906") ? req.headers["accept-language"] !== "fr" : stryMutAct_9fa48("1905") ? false : stryMutAct_9fa48("1904") ? true : (stryCov_9fa48("1904", "1905", "1906"), req.headers["accept-language"] === "fr")) ? "fr" : "en")
              }));
            }
          }

          // Handle other CustomErrors
          if (stryMutAct_9fa48("1912") ? false : stryMutAct_9fa48("1911") ? true : (stryCov_9fa48("1911", "1912"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1913")) {
              {}
            } else {
              stryCov_9fa48("1913");
              return res.status(stryMutAct_9fa48("1916") ? error.status && 500 : stryMutAct_9fa48("1915") ? false : stryMutAct_9fa48("1914") ? true : (stryCov_9fa48("1914", "1915", "1916"), error.status || 500)).json(stryMutAct_9fa48("1917") ? {} : (stryCov_9fa48("1917"), {
                status: stryMutAct_9fa48("1918") ? true : (stryCov_9fa48("1918"), false),
                message: error.getMessage((stryMutAct_9fa48("1921") ? req.headers["accept-language"] !== "fr" : stryMutAct_9fa48("1920") ? false : stryMutAct_9fa48("1919") ? true : (stryCov_9fa48("1919", "1920", "1921"), req.headers["accept-language"] === "fr")) ? "fr" : "en")
              }));
            }
          }

          // Default error handling
          return res.status(500).json(stryMutAct_9fa48("1926") ? {} : (stryCov_9fa48("1926"), {
            status: stryMutAct_9fa48("1927") ? true : (stryCov_9fa48("1927"), false),
            message: "An error occurred while creating program general information",
            error: error.message
          }));
        }
      }
    }
  }

  /**
   * Handles adding eligibility criteria to the program (Step 2)
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async addEligibilityCriteria(req, res) {
    if (stryMutAct_9fa48("1929")) {
      {}
    } else {
      stryCov_9fa48("1929");
      try {
        if (stryMutAct_9fa48("1930")) {
          {}
        } else {
          stryCov_9fa48("1930");
          const {
            programId
          } = req.params;
          logger.info(`Request received for adding eligibility criteria to program ${programId}`);

          // Call service
          const criteria = await programSetupService.addEligibilityCriteria(programId, req.body);

          // Return response
          return res.status(201).json(stryMutAct_9fa48("1932") ? {} : (stryCov_9fa48("1932"), {
            status: stryMutAct_9fa48("1933") ? false : (stryCov_9fa48("1933"), true),
            message: "Eligibility criteria added successfully",
            data: criteria
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1935")) {
          {}
        } else {
          stryCov_9fa48("1935");
          logger.error(`Error adding eligibility criteria: ${error.message}`);
          const status = error instanceof CustomError ? error.statusCode : 500;
          const message = error instanceof CustomError ? error.getMessage((stryMutAct_9fa48("1939") ? req.headers["accept-language"] !== "fr" : stryMutAct_9fa48("1938") ? false : stryMutAct_9fa48("1937") ? true : (stryCov_9fa48("1937", "1938", "1939"), req.headers["accept-language"] === "fr")) ? "fr" : "en") : "An error occurred while adding eligibility criteria";
          return res.status(status).json(stryMutAct_9fa48("1945") ? {} : (stryCov_9fa48("1945"), {
            status: stryMutAct_9fa48("1946") ? true : (stryCov_9fa48("1946"), false),
            message: message
          }));
        }
      }
    }
  }

  /**
   * Handles adding assessment criteria to the program (Step 3)
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async addAssessmentCriteria(req, res) {
    if (stryMutAct_9fa48("1947")) {
      {}
    } else {
      stryCov_9fa48("1947");
      try {
        if (stryMutAct_9fa48("1948")) {
          {}
        } else {
          stryCov_9fa48("1948");
          const {
            programId
          } = req.params;
          logger.info(`Request received for adding assessment criteria to program ${programId}`);

          // Call service
          const criteria = await programSetupService.addAssessmentCriteria(programId, req.body);

          // Return response
          return res.status(201).json(stryMutAct_9fa48("1950") ? {} : (stryCov_9fa48("1950"), {
            status: stryMutAct_9fa48("1951") ? false : (stryCov_9fa48("1951"), true),
            message: "Assessment criteria added successfully",
            data: criteria
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1953")) {
          {}
        } else {
          stryCov_9fa48("1953");
          logger.error(`Error adding assessment criteria: ${error.message}`);
          const status = error instanceof CustomError ? error.statusCode : 500;
          const message = error instanceof CustomError ? error.getMessage((stryMutAct_9fa48("1957") ? req.headers["accept-language"] !== "fr" : stryMutAct_9fa48("1956") ? false : stryMutAct_9fa48("1955") ? true : (stryCov_9fa48("1955", "1956", "1957"), req.headers["accept-language"] === "fr")) ? "fr" : "en") : "An error occurred while adding assessment criteria";
          return res.status(status).json(stryMutAct_9fa48("1963") ? {} : (stryCov_9fa48("1963"), {
            status: stryMutAct_9fa48("1964") ? true : (stryCov_9fa48("1964"), false),
            message: message
          }));
        }
      }
    }
  }

  /**
   * Handles setting up program phases and steps (Step 4)
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async setupProgramPhases(req, res) {
    if (stryMutAct_9fa48("1965")) {
      {}
    } else {
      stryCov_9fa48("1965");
      try {
        if (stryMutAct_9fa48("1966")) {
          {}
        } else {
          stryCov_9fa48("1966");
          const {
            programId
          } = req.params;
          logger.info(`Request received for setting up program phases ${programId}`);

          // Call service
          const phases = await programSetupService.setupProgramPhases(programId, req.body);

          // Return response
          return res.status(201).json(stryMutAct_9fa48("1968") ? {} : (stryCov_9fa48("1968"), {
            status: stryMutAct_9fa48("1969") ? false : (stryCov_9fa48("1969"), true),
            message: "Program phases configured successfully",
            data: phases
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1971")) {
          {}
        } else {
          stryCov_9fa48("1971");
          logger.error(`Error setting up program phases: ${error.message}`);
          const status = error instanceof CustomError ? error.statusCode : 500;
          const message = error instanceof CustomError ? error.getMessage((stryMutAct_9fa48("1975") ? req.headers["accept-language"] !== "fr" : stryMutAct_9fa48("1974") ? false : stryMutAct_9fa48("1973") ? true : (stryCov_9fa48("1973", "1974", "1975"), req.headers["accept-language"] === "fr")) ? "fr" : "en") : "An error occurred while setting up program phases";
          return res.status(status).json(stryMutAct_9fa48("1981") ? {} : (stryCov_9fa48("1981"), {
            status: stryMutAct_9fa48("1982") ? true : (stryCov_9fa48("1982"), false),
            message: message
          }));
        }
      }
    }
  }

  /**
   * Handles complete program setup in a single operation
   * @param {Object} req - HTTP Request
   * @param {Object} res - HTTP Response
   */
  async setupCompleteProgram(req, res) {
    if (stryMutAct_9fa48("1983")) {
      {}
    } else {
      stryCov_9fa48("1983");
      try {
        if (stryMutAct_9fa48("1984")) {
          {}
        } else {
          stryCov_9fa48("1984");
          logger.info("Request received for complete program setup");

          // Process uploaded files for the general info section
          const payload = stryMutAct_9fa48("1986") ? {} : (stryCov_9fa48("1986"), {
            ...req.body
          });
          if (stryMutAct_9fa48("1988") ? false : stryMutAct_9fa48("1987") ? true : (stryCov_9fa48("1987", "1988"), req.files)) {
            if (stryMutAct_9fa48("1989")) {
              {}
            } else {
              stryCov_9fa48("1989");
              if (stryMutAct_9fa48("1992") ? false : stryMutAct_9fa48("1991") ? true : stryMutAct_9fa48("1990") ? payload.generalInfo : (stryCov_9fa48("1990", "1991", "1992"), !payload.generalInfo)) {
                if (stryMutAct_9fa48("1993")) {
                  {}
                } else {
                  stryCov_9fa48("1993");
                  payload.generalInfo = {};
                }
              }

              // Process logo file if uploaded
              if (stryMutAct_9fa48("1996") ? req.files.logoProgram || req.files.logoProgram.length > 0 : stryMutAct_9fa48("1995") ? false : stryMutAct_9fa48("1994") ? true : (stryCov_9fa48("1994", "1995", "1996"), req.files.logoProgram && (stryMutAct_9fa48("1999") ? req.files.logoProgram.length <= 0 : stryMutAct_9fa48("1998") ? req.files.logoProgram.length >= 0 : stryMutAct_9fa48("1997") ? true : (stryCov_9fa48("1997", "1998", "1999"), req.files.logoProgram.length > 0)))) {
                if (stryMutAct_9fa48("2000")) {
                  {}
                } else {
                  stryCov_9fa48("2000");
                  const logoFile = req.files.logoProgram[0];
                  // Store relative path to the logo file
                  payload.generalInfo.logoProgram = `/${logoFile.path.replace(/\\/g, "/")}`;
                }
              }

              // Process signature file if uploaded
              if (stryMutAct_9fa48("2005") ? req.files.coordinatorSignature || req.files.coordinatorSignature.length > 0 : stryMutAct_9fa48("2004") ? false : stryMutAct_9fa48("2003") ? true : (stryCov_9fa48("2003", "2004", "2005"), req.files.coordinatorSignature && (stryMutAct_9fa48("2008") ? req.files.coordinatorSignature.length <= 0 : stryMutAct_9fa48("2007") ? req.files.coordinatorSignature.length >= 0 : stryMutAct_9fa48("2006") ? true : (stryCov_9fa48("2006", "2007", "2008"), req.files.coordinatorSignature.length > 0)))) {
                if (stryMutAct_9fa48("2009")) {
                  {}
                } else {
                  stryCov_9fa48("2009");
                  const signatureFile = req.files.coordinatorSignature[0];
                  // Store relative path to the signature file
                  payload.generalInfo.coordinatorSignature = `/${signatureFile.path.replace(/\\/g, "/")}`;
                }
              }
            }
          }

          // Call service
          const result = await programSetupService.setupCompleteProgram(payload);

          // Return response
          return res.status(201).json(stryMutAct_9fa48("2012") ? {} : (stryCov_9fa48("2012"), {
            status: stryMutAct_9fa48("2013") ? false : (stryCov_9fa48("2013"), true),
            message: "Program configured successfully",
            data: result
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("2015")) {
          {}
        } else {
          stryCov_9fa48("2015");
          logger.error(`Error during complete program setup: ${error.message}`);

          // Handle ImprintNotFoundError specifically
          if (stryMutAct_9fa48("2018") ? false : stryMutAct_9fa48("2017") ? true : (stryCov_9fa48("2017", "2018"), error instanceof ImprintNotFoundError)) {
            if (stryMutAct_9fa48("2019")) {
              {}
            } else {
              stryCov_9fa48("2019");
              return res.status(404).json(stryMutAct_9fa48("2020") ? {} : (stryCov_9fa48("2020"), {
                status: stryMutAct_9fa48("2021") ? true : (stryCov_9fa48("2021"), false),
                message: "One or more selected imprints do not exist",
                error: error.getMessage((stryMutAct_9fa48("2025") ? req.headers["accept-language"] !== "fr" : stryMutAct_9fa48("2024") ? false : stryMutAct_9fa48("2023") ? true : (stryCov_9fa48("2023", "2024", "2025"), req.headers["accept-language"] === "fr")) ? "fr" : "en")
              }));
            }
          }

          // Handle other CustomErrors
          if (stryMutAct_9fa48("2031") ? false : stryMutAct_9fa48("2030") ? true : (stryCov_9fa48("2030", "2031"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2032")) {
              {}
            } else {
              stryCov_9fa48("2032");
              return res.status(stryMutAct_9fa48("2035") ? error.status && 500 : stryMutAct_9fa48("2034") ? false : stryMutAct_9fa48("2033") ? true : (stryCov_9fa48("2033", "2034", "2035"), error.status || 500)).json(stryMutAct_9fa48("2036") ? {} : (stryCov_9fa48("2036"), {
                status: stryMutAct_9fa48("2037") ? true : (stryCov_9fa48("2037"), false),
                message: error.getMessage((stryMutAct_9fa48("2040") ? req.headers["accept-language"] !== "fr" : stryMutAct_9fa48("2039") ? false : stryMutAct_9fa48("2038") ? true : (stryCov_9fa48("2038", "2039", "2040"), req.headers["accept-language"] === "fr")) ? "fr" : "en")
              }));
            }
          }

          // Default error handling
          return res.status(500).json(stryMutAct_9fa48("2045") ? {} : (stryCov_9fa48("2045"), {
            status: stryMutAct_9fa48("2046") ? true : (stryCov_9fa48("2046"), false),
            message: "An error occurred during complete program setup",
            error: error.message
          }));
        }
      }
    }
  }
}
module.exports = new ProgramSetupController();