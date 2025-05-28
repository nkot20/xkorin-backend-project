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
const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const logger = require("../logger");
const ParticipantService = require("../services/ParticipantService");
const ProgramService = require("../services/ProgramService");
const {
  ParticipantStatus
} = require("../utils/enum");
const {
  ParticipantNotFoundError,
  ParticipantCreationFailedError,
  ParticipantAlreadyExistsError,
  InvalidCSVFormatError,
  InvalidStatusTransitionError
} = require("../exceptions");
const config = require("../config/config");
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
class ParticipantController {
  /**
   * @route POST /create
   * @desc Create a new participant for a program
   * @access Private
   */
  async createParticipant(req, res) {
    if (stryMutAct_9fa48("1356")) {
      {}
    } else {
      stryCov_9fa48("1356");
      try {
        if (stryMutAct_9fa48("1357")) {
          {}
        } else {
          stryCov_9fa48("1357");
          const participantData = stryMutAct_9fa48("1358") ? {} : (stryCov_9fa48("1358"), {
            email: req.body.email,
            tel: stryMutAct_9fa48("1361") ? req.body.tel && null : stryMutAct_9fa48("1360") ? false : stryMutAct_9fa48("1359") ? true : (stryCov_9fa48("1359", "1360", "1361"), req.body.tel || null),
            programId: req.body.programId,
            promoterName: stryMutAct_9fa48("1364") ? req.body.promoterName && null : stryMutAct_9fa48("1363") ? false : stryMutAct_9fa48("1362") ? true : (stryCov_9fa48("1362", "1363", "1364"), req.body.promoterName || null),
            companyName: stryMutAct_9fa48("1367") ? req.body.companyName && null : stryMutAct_9fa48("1366") ? false : stryMutAct_9fa48("1365") ? true : (stryCov_9fa48("1365", "1366", "1367"), req.body.companyName || null)
          });
          const participant = await ParticipantService.createParticipant(participantData);
          return res.status(201).json(stryMutAct_9fa48("1368") ? {} : (stryCov_9fa48("1368"), {
            success: stryMutAct_9fa48("1369") ? false : (stryCov_9fa48("1369"), true),
            message: "Participant created successfully",
            data: participant
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1371")) {
          {}
        } else {
          stryCov_9fa48("1371");
          logger.error(`Error in createParticipant: ${error.message}`);
          if (stryMutAct_9fa48("1374") ? false : stryMutAct_9fa48("1373") ? true : (stryCov_9fa48("1373", "1374"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1375")) {
              {}
            } else {
              stryCov_9fa48("1375");
              res.status(error.status).json(stryMutAct_9fa48("1376") ? {} : (stryCov_9fa48("1376"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1377")) {
              {}
            } else {
              stryCov_9fa48("1377");
              throw new GeneralInternalServerError();
            }
          }
        }
      }
    }
  }
  async createMultipleParticipants(req, res) {
    if (stryMutAct_9fa48("1378")) {
      {}
    } else {
      stryCov_9fa48("1378");
      try {
        if (stryMutAct_9fa48("1379")) {
          {}
        } else {
          stryCov_9fa48("1379");
          if (stryMutAct_9fa48("1382") ? false : stryMutAct_9fa48("1381") ? true : stryMutAct_9fa48("1380") ? Array.isArray(req.body) : (stryCov_9fa48("1380", "1381", "1382"), !Array.isArray(req.body))) {
            if (stryMutAct_9fa48("1383")) {
              {}
            } else {
              stryCov_9fa48("1383");
              throw new BadRequestError('Input must be an array of participants');
            }
          }

          // Formatage of the data
          const participantsData = req.body.map(stryMutAct_9fa48("1385") ? () => undefined : (stryCov_9fa48("1385"), item => stryMutAct_9fa48("1386") ? {} : (stryCov_9fa48("1386"), {
            email: item.email,
            tel: stryMutAct_9fa48("1389") ? item.tel && null : stryMutAct_9fa48("1388") ? false : stryMutAct_9fa48("1387") ? true : (stryCov_9fa48("1387", "1388", "1389"), item.tel || null),
            programId: item.programId,
            promoterName: stryMutAct_9fa48("1392") ? item.promoterName && null : stryMutAct_9fa48("1391") ? false : stryMutAct_9fa48("1390") ? true : (stryCov_9fa48("1390", "1391", "1392"), item.promoterName || null),
            companyName: stryMutAct_9fa48("1395") ? item.companyName && null : stryMutAct_9fa48("1394") ? false : stryMutAct_9fa48("1393") ? true : (stryCov_9fa48("1393", "1394", "1395"), item.companyName || null)
          })));

          // Creation of the participants
          const results = await ParticipantService.createMultipleParticipants(participantsData);

          // Calcul of the statistics
          const successCount = stryMutAct_9fa48("1396") ? results.length : (stryCov_9fa48("1396"), results.filter(stryMutAct_9fa48("1397") ? () => undefined : (stryCov_9fa48("1397"), r => stryMutAct_9fa48("1400") ? r.status !== 'success' : stryMutAct_9fa48("1399") ? false : stryMutAct_9fa48("1398") ? true : (stryCov_9fa48("1398", "1399", "1400"), r.status === 'success'))).length);
          const errorCount = stryMutAct_9fa48("1402") ? results.length + successCount : (stryCov_9fa48("1402"), results.length - successCount);
          return res.status(207).json(stryMutAct_9fa48("1403") ? {} : (stryCov_9fa48("1403"), {
            success: stryMutAct_9fa48("1404") ? false : (stryCov_9fa48("1404"), true),
            message: `Batch creation completed (${successCount} succeeded, ${errorCount} failed)`,
            data: results,
            counts: stryMutAct_9fa48("1406") ? {} : (stryCov_9fa48("1406"), {
              total: results.length,
              success: successCount,
              error: errorCount
            })
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1407")) {
          {}
        } else {
          stryCov_9fa48("1407");
          logger.error(`Error in createMultipleParticipants: ${error.message}`);
          if (stryMutAct_9fa48("1410") ? false : stryMutAct_9fa48("1409") ? true : (stryCov_9fa48("1409", "1410"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1411")) {
              {}
            } else {
              stryCov_9fa48("1411");
              res.status(error.status).json(stryMutAct_9fa48("1412") ? {} : (stryCov_9fa48("1412"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1413")) {
              {}
            } else {
              stryCov_9fa48("1413");
              logger.error(`Unexpected error: ${error.stack}`);
              throw new GeneralInternalServerError();
            }
          }
        }
      }
    }
  }

  /**
   * @route POST /import
   * @desc Import participants from CSV file
   * @access Private
   */
  async importParticipants(req, res) {
    if (stryMutAct_9fa48("1415")) {
      {}
    } else {
      stryCov_9fa48("1415");
      try {
        if (stryMutAct_9fa48("1416")) {
          {}
        } else {
          stryCov_9fa48("1416");
          if (stryMutAct_9fa48("1419") ? false : stryMutAct_9fa48("1418") ? true : stryMutAct_9fa48("1417") ? req.file : (stryCov_9fa48("1417", "1418", "1419"), !req.file)) {
            if (stryMutAct_9fa48("1420")) {
              {}
            } else {
              stryCov_9fa48("1420");
              return res.status(400).json(stryMutAct_9fa48("1421") ? {} : (stryCov_9fa48("1421"), {
                message: "No file uploaded"
              }));
            }
          }
          const programId = req.body.programId;
          const result = await ParticipantService.importParticipantsFromCSV(req.file, programId);
          res.status(200).json(result);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1423")) {
          {}
        } else {
          stryCov_9fa48("1423");
          logger.error("Error in importParticipants controller:", error.message);
          if (stryMutAct_9fa48("1426") ? false : stryMutAct_9fa48("1425") ? true : (stryCov_9fa48("1425", "1426"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1427")) {
              {}
            } else {
              stryCov_9fa48("1427");
              res.status(error.status).json(stryMutAct_9fa48("1428") ? {} : (stryCov_9fa48("1428"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1429")) {
              {}
            } else {
              stryCov_9fa48("1429");
              throw new GeneralInternalServerError();
            }
          }
        }
      }
    }
  }

  /**
   * @route GET /program/:programId
   * @desc Get all participants for a program
   * @access Private
   */
  async getParticipantsByProgram(req, res) {
    if (stryMutAct_9fa48("1430")) {
      {}
    } else {
      stryCov_9fa48("1430");
      try {
        if (stryMutAct_9fa48("1431")) {
          {}
        } else {
          stryCov_9fa48("1431");
          const programId = req.params.programId;

          // Required parameter
          if (stryMutAct_9fa48("1434") ? false : stryMutAct_9fa48("1433") ? true : stryMutAct_9fa48("1432") ? programId : (stryCov_9fa48("1432", "1433", "1434"), !programId)) {
            if (stryMutAct_9fa48("1435")) {
              {}
            } else {
              stryCov_9fa48("1435");
              return res.status(404).json(stryMutAct_9fa48("1436") ? {} : (stryCov_9fa48("1436"), {
                success: stryMutAct_9fa48("1437") ? true : (stryCov_9fa48("1437"), false),
                code: "PROGRAM_NOT_FOUND",
                message: "Program ID is required"
              }));
            }
          }
          const participants = await ParticipantService.getParticipantsByProgram(programId);
          return res.status(200).json(participants);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1440")) {
          {}
        } else {
          stryCov_9fa48("1440");
          logger.error("Error in getParticipantsByProgram controller:", error.message, error.stack);

          // Specific handling for the program not found error
          if (stryMutAct_9fa48("1444") ? error instanceof ProgramNotFoundError && error.name === "ProgramNotFoundError" : stryMutAct_9fa48("1443") ? false : stryMutAct_9fa48("1442") ? true : (stryCov_9fa48("1442", "1443", "1444"), error instanceof ProgramNotFoundError || (stryMutAct_9fa48("1446") ? error.name !== "ProgramNotFoundError" : stryMutAct_9fa48("1445") ? false : (stryCov_9fa48("1445", "1446"), error.name === "ProgramNotFoundError")))) {
            if (stryMutAct_9fa48("1448")) {
              {}
            } else {
              stryCov_9fa48("1448");
              return res.status(404).json(stryMutAct_9fa48("1449") ? {} : (stryCov_9fa48("1449"), {
                success: stryMutAct_9fa48("1450") ? true : (stryCov_9fa48("1450"), false),
                code: "PROGRAM_NOT_FOUND",
                message: "Program not found"
              }));
            }
          }

          // Handling of MongoDB CastError (invalid ID)
          if (stryMutAct_9fa48("1455") ? error.name === "CastError" || error.kind === "ObjectId" : stryMutAct_9fa48("1454") ? false : stryMutAct_9fa48("1453") ? true : (stryCov_9fa48("1453", "1454", "1455"), (stryMutAct_9fa48("1457") ? error.name !== "CastError" : stryMutAct_9fa48("1456") ? true : (stryCov_9fa48("1456", "1457"), error.name === "CastError")) && (stryMutAct_9fa48("1460") ? error.kind !== "ObjectId" : stryMutAct_9fa48("1459") ? true : (stryCov_9fa48("1459", "1460"), error.kind === "ObjectId")))) {
            if (stryMutAct_9fa48("1462")) {
              {}
            } else {
              stryCov_9fa48("1462");
              return res.status(404).json(stryMutAct_9fa48("1463") ? {} : (stryCov_9fa48("1463"), {
                success: stryMutAct_9fa48("1464") ? true : (stryCov_9fa48("1464"), false),
                code: "INVALID_PROGRAM_ID",
                message: "Invalid program ID format"
              }));
            }
          }

          // Other custom errors
          if (stryMutAct_9fa48("1468") ? false : stryMutAct_9fa48("1467") ? true : (stryCov_9fa48("1467", "1468"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1469")) {
              {}
            } else {
              stryCov_9fa48("1469");
              return res.status(error.status).json(stryMutAct_9fa48("1470") ? {} : (stryCov_9fa48("1470"), {
                success: stryMutAct_9fa48("1471") ? true : (stryCov_9fa48("1471"), false),
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          }

          // Generic error
          const internalError = new GeneralInternalServerError();
          return res.status(internalError.status).json(stryMutAct_9fa48("1472") ? {} : (stryCov_9fa48("1472"), {
            success: stryMutAct_9fa48("1473") ? true : (stryCov_9fa48("1473"), false),
            code: internalError.code,
            message: internalError.getMessage(req.lang)
          }));
        }
      }
    }
  }

  /**
   * @route GET /code/:code
   * @desc Get participant by code
   * @access Public
   */
  async getParticipantByCode(req, res) {
    if (stryMutAct_9fa48("1474")) {
      {}
    } else {
      stryCov_9fa48("1474");
      try {
        if (stryMutAct_9fa48("1475")) {
          {}
        } else {
          stryCov_9fa48("1475");
          const code = req.params.code;
          const participant = await ParticipantService.getParticipantByCode(code);
          res.status(200).json(participant);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1476")) {
          {}
        } else {
          stryCov_9fa48("1476");
          logger.error("Error in getParticipantByCode controller:", error.message);
          if (stryMutAct_9fa48("1479") ? false : stryMutAct_9fa48("1478") ? true : (stryCov_9fa48("1478", "1479"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1480")) {
              {}
            } else {
              stryCov_9fa48("1480");
              return res.status(error.status).json(stryMutAct_9fa48("1481") ? {} : (stryCov_9fa48("1481"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1482")) {
              {}
            } else {
              stryCov_9fa48("1482");
              const internalError = new GeneralInternalServerError();
              return res.status(internalError.status).json(stryMutAct_9fa48("1483") ? {} : (stryCov_9fa48("1483"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * @route POST /link-usager
   * @desc Link a usager to a participant by code
   * @access Public
   */
  async linkUsagerToParticipant(req, res) {
    if (stryMutAct_9fa48("1484")) {
      {}
    } else {
      stryCov_9fa48("1484");
      try {
        if (stryMutAct_9fa48("1485")) {
          {}
        } else {
          stryCov_9fa48("1485");
          const {
            code,
            usagerId
          } = req.body;
          const updatedParticipant = await ParticipantService.updateParticipantUsager(code, usagerId);
          res.status(200).json(updatedParticipant);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1486")) {
          {}
        } else {
          stryCov_9fa48("1486");
          logger.error("Error in linkUsagerToParticipant controller:", error.message);
          if (stryMutAct_9fa48("1489") ? false : stryMutAct_9fa48("1488") ? true : (stryCov_9fa48("1488", "1489"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1490")) {
              {}
            } else {
              stryCov_9fa48("1490");
              res.status(error.status).json(stryMutAct_9fa48("1491") ? {} : (stryCov_9fa48("1491"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1492")) {
              {}
            } else {
              stryCov_9fa48("1492");
              throw new GeneralInternalServerError();
            }
          }
        }
      }
    }
  }

  /**
  * @route GET /institution/:institutionId
  * @desc Get all participants from programs of an institution
  * @access Private
  */
  async getParticipantsByInstitutionId(req, res) {
    if (stryMutAct_9fa48("1493")) {
      {}
    } else {
      stryCov_9fa48("1493");
      try {
        if (stryMutAct_9fa48("1494")) {
          {}
        } else {
          stryCov_9fa48("1494");
          const institutionId = req.params.institutionId;
          if (stryMutAct_9fa48("1497") ? false : stryMutAct_9fa48("1496") ? true : stryMutAct_9fa48("1495") ? institutionId : (stryCov_9fa48("1495", "1496", "1497"), !institutionId)) {
            if (stryMutAct_9fa48("1498")) {
              {}
            } else {
              stryCov_9fa48("1498");
              return res.status(400).json(stryMutAct_9fa48("1499") ? {} : (stryCov_9fa48("1499"), {
                success: stryMutAct_9fa48("1500") ? true : (stryCov_9fa48("1500"), false),
                code: "MISSING_INSTITUTION_ID",
                message: "Institution ID is required"
              }));
            }
          }
          logger.info(`Request to get participants for institution: ${institutionId}`);
          const participants = await ParticipantService.getParticipantsByInstitutionId(institutionId);
          logger.info(`Successfully retrieved ${participants.length} participants`);
          return res.status(200).json(stryMutAct_9fa48("1505") ? {} : (stryCov_9fa48("1505"), {
            success: stryMutAct_9fa48("1506") ? false : (stryCov_9fa48("1506"), true),
            data: participants,
            count: participants.length,
            message: `Retrieved ${participants.length} participants for institution ID: ${institutionId}`
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1508")) {
          {}
        } else {
          stryCov_9fa48("1508");
          logger.error(`Error in getParticipantsByInstitutionId: ${error.stack}`);
          if (stryMutAct_9fa48("1511") ? false : stryMutAct_9fa48("1510") ? true : (stryCov_9fa48("1510", "1511"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1512")) {
              {}
            } else {
              stryCov_9fa48("1512");
              return res.status(error.status).json(stryMutAct_9fa48("1513") ? {} : (stryCov_9fa48("1513"), {
                success: stryMutAct_9fa48("1514") ? true : (stryCov_9fa48("1514"), false),
                code: error.code,
                message: error.getMessage(stryMutAct_9fa48("1517") ? req.lang && "fr" : stryMutAct_9fa48("1516") ? false : stryMutAct_9fa48("1515") ? true : (stryCov_9fa48("1515", "1516", "1517"), req.lang || "fr"))
              }));
            }
          } else {
            if (stryMutAct_9fa48("1519")) {
              {}
            } else {
              stryCov_9fa48("1519");
              const internalError = new GeneralInternalServerError();
              return res.status(internalError.status).json(stryMutAct_9fa48("1520") ? {} : (stryCov_9fa48("1520"), {
                success: stryMutAct_9fa48("1521") ? true : (stryCov_9fa48("1521"), false),
                code: internalError.code,
                message: internalError.getMessage(stryMutAct_9fa48("1524") ? req.lang && "fr" : stryMutAct_9fa48("1523") ? false : stryMutAct_9fa48("1522") ? true : (stryCov_9fa48("1522", "1523", "1524"), req.lang || "fr"))
              }));
            }
          }
        }
      }
    }
  }

  /**
   * @route GET /institution/:institutionId/participants/evolution
   * @desc Get the evolution of participant count for an institution
   * @access Private
   */
  async getParticipantCountEvolution(req, res) {
    if (stryMutAct_9fa48("1526")) {
      {}
    } else {
      stryCov_9fa48("1526");
      try {
        if (stryMutAct_9fa48("1527")) {
          {}
        } else {
          stryCov_9fa48("1527");
          const {
            institutionId
          } = req.params;
          const {
            period = 'day',
            days = 1
          } = req.query;
          if (stryMutAct_9fa48("1531") ? false : stryMutAct_9fa48("1530") ? true : stryMutAct_9fa48("1529") ? institutionId : (stryCov_9fa48("1529", "1530", "1531"), !institutionId)) {
            if (stryMutAct_9fa48("1532")) {
              {}
            } else {
              stryCov_9fa48("1532");
              return res.status(400).json(stryMutAct_9fa48("1533") ? {} : (stryCov_9fa48("1533"), {
                success: stryMutAct_9fa48("1534") ? true : (stryCov_9fa48("1534"), false),
                message: "Institution ID is required"
              }));
            }
          }

          // Convert days to number
          const daysInterval = parseInt(days, 10);

          // Validate parameters
          if (stryMutAct_9fa48("1538") ? isNaN(daysInterval) && daysInterval < 1 : stryMutAct_9fa48("1537") ? false : stryMutAct_9fa48("1536") ? true : (stryCov_9fa48("1536", "1537", "1538"), isNaN(daysInterval) || (stryMutAct_9fa48("1541") ? daysInterval >= 1 : stryMutAct_9fa48("1540") ? daysInterval <= 1 : stryMutAct_9fa48("1539") ? false : (stryCov_9fa48("1539", "1540", "1541"), daysInterval < 1)))) {
            if (stryMutAct_9fa48("1542")) {
              {}
            } else {
              stryCov_9fa48("1542");
              return res.status(400).json(stryMutAct_9fa48("1543") ? {} : (stryCov_9fa48("1543"), {
                success: stryMutAct_9fa48("1544") ? true : (stryCov_9fa48("1544"), false),
                message: "Days parameter must be a positive number"
              }));
            }
          }
          if (stryMutAct_9fa48("1548") ? false : stryMutAct_9fa48("1547") ? true : stryMutAct_9fa48("1546") ? ['day', 'week', 'month'].includes(period) : (stryCov_9fa48("1546", "1547", "1548"), !(stryMutAct_9fa48("1549") ? [] : (stryCov_9fa48("1549"), ['day', 'week', 'month'])).includes(period))) {
            if (stryMutAct_9fa48("1553")) {
              {}
            } else {
              stryCov_9fa48("1553");
              return res.status(400).json(stryMutAct_9fa48("1554") ? {} : (stryCov_9fa48("1554"), {
                success: stryMutAct_9fa48("1555") ? true : (stryCov_9fa48("1555"), false),
                message: "Period must be 'day', 'week', or 'month'"
              }));
            }
          }
          const evolutionData = await ParticipantService.getParticipantEvolutionByPeriod(institutionId, period, daysInterval);
          return res.status(200).json(stryMutAct_9fa48("1557") ? {} : (stryCov_9fa48("1557"), {
            success: stryMutAct_9fa48("1558") ? false : (stryCov_9fa48("1558"), true),
            data: evolutionData,
            message: `Retrieved ${period}ly participant evolution for institution ID: ${institutionId}`
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1560")) {
          {}
        } else {
          stryCov_9fa48("1560");
          logger.error(`Error in getParticipantCountEvolution: ${error.stack}`);
          if (stryMutAct_9fa48("1563") ? false : stryMutAct_9fa48("1562") ? true : (stryCov_9fa48("1562", "1563"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1564")) {
              {}
            } else {
              stryCov_9fa48("1564");
              return res.status(error.status).json(stryMutAct_9fa48("1565") ? {} : (stryCov_9fa48("1565"), {
                success: stryMutAct_9fa48("1566") ? true : (stryCov_9fa48("1566"), false),
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1567")) {
              {}
            } else {
              stryCov_9fa48("1567");
              const internalError = new GeneralInternalServerError();
              return res.status(internalError.status).json(stryMutAct_9fa48("1568") ? {} : (stryCov_9fa48("1568"), {
                success: stryMutAct_9fa48("1569") ? true : (stryCov_9fa48("1569"), false),
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * @route GET /institution/:institutionId/participants/selection-rate
   * @desc Get the selection rate of participants for an institution
   * @access Private
   */
  async getParticipantSelectionRate(req, res) {
    if (stryMutAct_9fa48("1570")) {
      {}
    } else {
      stryCov_9fa48("1570");
      try {
        if (stryMutAct_9fa48("1571")) {
          {}
        } else {
          stryCov_9fa48("1571");
          const {
            institutionId
          } = req.params;
          if (stryMutAct_9fa48("1574") ? false : stryMutAct_9fa48("1573") ? true : stryMutAct_9fa48("1572") ? institutionId : (stryCov_9fa48("1572", "1573", "1574"), !institutionId)) {
            if (stryMutAct_9fa48("1575")) {
              {}
            } else {
              stryCov_9fa48("1575");
              return res.status(400).json(stryMutAct_9fa48("1576") ? {} : (stryCov_9fa48("1576"), {
                success: stryMutAct_9fa48("1577") ? true : (stryCov_9fa48("1577"), false),
                message: "Institution ID is required"
              }));
            }
          }
          const selectionRateData = await ParticipantService.getParticipantSelectionRate(institutionId);
          return res.status(200).json(stryMutAct_9fa48("1579") ? {} : (stryCov_9fa48("1579"), {
            success: stryMutAct_9fa48("1580") ? false : (stryCov_9fa48("1580"), true),
            data: selectionRateData,
            message: `Retrieved participant selection rate for institution ID: ${institutionId}`
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1582")) {
          {}
        } else {
          stryCov_9fa48("1582");
          logger.error(`Error in getParticipantSelectionRate: ${error.stack}`);
          if (stryMutAct_9fa48("1585") ? false : stryMutAct_9fa48("1584") ? true : (stryCov_9fa48("1584", "1585"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1586")) {
              {}
            } else {
              stryCov_9fa48("1586");
              return res.status(error.status).json(stryMutAct_9fa48("1587") ? {} : (stryCov_9fa48("1587"), {
                success: stryMutAct_9fa48("1588") ? true : (stryCov_9fa48("1588"), false),
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1589")) {
              {}
            } else {
              stryCov_9fa48("1589");
              const internalError = new GeneralInternalServerError();
              return res.status(internalError.status).json(stryMutAct_9fa48("1590") ? {} : (stryCov_9fa48("1590"), {
                success: stryMutAct_9fa48("1591") ? true : (stryCov_9fa48("1591"), false),
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * @route GET /participants/global-selection-rate
   * @desc Get the global selection rate of participants across all programs
   * @access Private
   */
  async getGlobalParticipantSelectionRate(req, res) {
    if (stryMutAct_9fa48("1592")) {
      {}
    } else {
      stryCov_9fa48("1592");
      try {
        if (stryMutAct_9fa48("1593")) {
          {}
        } else {
          stryCov_9fa48("1593");
          const selectionRateData = await ParticipantService.getGlobalParticipantSelectionRate();
          return res.status(200).json(stryMutAct_9fa48("1594") ? {} : (stryCov_9fa48("1594"), {
            success: stryMutAct_9fa48("1595") ? false : (stryCov_9fa48("1595"), true),
            data: selectionRateData,
            message: `Retrieved global participant selection rate`
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1597")) {
          {}
        } else {
          stryCov_9fa48("1597");
          logger.error(`Error in getGlobalParticipantSelectionRate: ${error.stack}`);
          if (stryMutAct_9fa48("1600") ? false : stryMutAct_9fa48("1599") ? true : (stryCov_9fa48("1599", "1600"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1601")) {
              {}
            } else {
              stryCov_9fa48("1601");
              return res.status(error.status).json(stryMutAct_9fa48("1602") ? {} : (stryCov_9fa48("1602"), {
                success: stryMutAct_9fa48("1603") ? true : (stryCov_9fa48("1603"), false),
                code: error.code,
                message: error.getMessage(stryMutAct_9fa48("1606") ? req.lang && "fr" : stryMutAct_9fa48("1605") ? false : stryMutAct_9fa48("1604") ? true : (stryCov_9fa48("1604", "1605", "1606"), req.lang || "fr"))
              }));
            }
          } else {
            if (stryMutAct_9fa48("1608")) {
              {}
            } else {
              stryCov_9fa48("1608");
              const internalError = new GeneralInternalServerError();
              return res.status(internalError.status).json(stryMutAct_9fa48("1609") ? {} : (stryCov_9fa48("1609"), {
                success: stryMutAct_9fa48("1610") ? true : (stryCov_9fa48("1610"), false),
                code: internalError.code,
                message: internalError.getMessage(stryMutAct_9fa48("1613") ? req.lang && "fr" : stryMutAct_9fa48("1612") ? false : stryMutAct_9fa48("1611") ? true : (stryCov_9fa48("1611", "1612", "1613"), req.lang || "fr"))
              }));
            }
          }
        }
      }
    }
  }

  /**
   * @route GET /participants/growth-rate/:institutionId
   * @desc Get the growth rate of participants for an institution
   * @access Private
   */
  async getParticipantGrowthRate(req, res) {
    if (stryMutAct_9fa48("1615")) {
      {}
    } else {
      stryCov_9fa48("1615");
      try {
        if (stryMutAct_9fa48("1616")) {
          {}
        } else {
          stryCov_9fa48("1616");
          const {
            institutionId
          } = req.params;
          const periodInDays = req.query.period ? parseInt(req.query.period) : 30;
          if (stryMutAct_9fa48("1619") ? false : stryMutAct_9fa48("1618") ? true : stryMutAct_9fa48("1617") ? institutionId : (stryCov_9fa48("1617", "1618", "1619"), !institutionId)) {
            if (stryMutAct_9fa48("1620")) {
              {}
            } else {
              stryCov_9fa48("1620");
              return res.status(400).json(stryMutAct_9fa48("1621") ? {} : (stryCov_9fa48("1621"), {
                success: stryMutAct_9fa48("1622") ? true : (stryCov_9fa48("1622"), false),
                code: "MISSING_INSTITUTION_ID",
                message: "Institution ID is required"
              }));
            }
          }
          if (stryMutAct_9fa48("1627") ? isNaN(periodInDays) && periodInDays <= 0 : stryMutAct_9fa48("1626") ? false : stryMutAct_9fa48("1625") ? true : (stryCov_9fa48("1625", "1626", "1627"), isNaN(periodInDays) || (stryMutAct_9fa48("1630") ? periodInDays > 0 : stryMutAct_9fa48("1629") ? periodInDays < 0 : stryMutAct_9fa48("1628") ? false : (stryCov_9fa48("1628", "1629", "1630"), periodInDays <= 0)))) {
            if (stryMutAct_9fa48("1631")) {
              {}
            } else {
              stryCov_9fa48("1631");
              return res.status(400).json(stryMutAct_9fa48("1632") ? {} : (stryCov_9fa48("1632"), {
                success: stryMutAct_9fa48("1633") ? true : (stryCov_9fa48("1633"), false),
                code: "INVALID_PERIOD",
                message: "Period must be a positive number"
              }));
            }
          }
          logger.info(`Request to get growth rate for institution: ${institutionId} over ${periodInDays} days`);
          const growthData = await ParticipantService.getParticipantGrowthRate(institutionId, periodInDays);
          logger.info(`Successfully calculated growth rate: ${growthData.growthRate}%`);
          return res.status(200).json(stryMutAct_9fa48("1638") ? {} : (stryCov_9fa48("1638"), {
            success: stryMutAct_9fa48("1639") ? false : (stryCov_9fa48("1639"), true),
            data: growthData,
            message: `Retrieved participant growth rate for institution ID: ${institutionId}`
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1641")) {
          {}
        } else {
          stryCov_9fa48("1641");
          logger.error(`Error in getParticipantGrowthRate: ${error.stack}`);
          if (stryMutAct_9fa48("1644") ? false : stryMutAct_9fa48("1643") ? true : (stryCov_9fa48("1643", "1644"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1645")) {
              {}
            } else {
              stryCov_9fa48("1645");
              return res.status(error.status).json(stryMutAct_9fa48("1646") ? {} : (stryCov_9fa48("1646"), {
                success: stryMutAct_9fa48("1647") ? true : (stryCov_9fa48("1647"), false),
                code: error.code,
                message: error.getMessage(stryMutAct_9fa48("1650") ? req.lang && "fr" : stryMutAct_9fa48("1649") ? false : stryMutAct_9fa48("1648") ? true : (stryCov_9fa48("1648", "1649", "1650"), req.lang || "fr"))
              }));
            }
          } else {
            if (stryMutAct_9fa48("1652")) {
              {}
            } else {
              stryCov_9fa48("1652");
              const internalError = new GeneralInternalServerError();
              return res.status(internalError.status).json(stryMutAct_9fa48("1653") ? {} : (stryCov_9fa48("1653"), {
                success: stryMutAct_9fa48("1654") ? true : (stryCov_9fa48("1654"), false),
                code: internalError.code,
                message: internalError.getMessage(stryMutAct_9fa48("1657") ? req.lang && "fr" : stryMutAct_9fa48("1656") ? false : stryMutAct_9fa48("1655") ? true : (stryCov_9fa48("1655", "1656", "1657"), req.lang || "fr"))
              }));
            }
          }
        }
      }
    }
  }

  /**
   * @route GET /participants/selected/:institutionId
   * @desc Get the count of selected participants for an institution
   * @access Private
   */
  async getSelectedParticipantsCount(req, res) {
    if (stryMutAct_9fa48("1659")) {
      {}
    } else {
      stryCov_9fa48("1659");
      try {
        if (stryMutAct_9fa48("1660")) {
          {}
        } else {
          stryCov_9fa48("1660");
          const {
            institutionId
          } = req.params;
          if (stryMutAct_9fa48("1663") ? false : stryMutAct_9fa48("1662") ? true : stryMutAct_9fa48("1661") ? institutionId : (stryCov_9fa48("1661", "1662", "1663"), !institutionId)) {
            if (stryMutAct_9fa48("1664")) {
              {}
            } else {
              stryCov_9fa48("1664");
              return res.status(400).json(stryMutAct_9fa48("1665") ? {} : (stryCov_9fa48("1665"), {
                success: stryMutAct_9fa48("1666") ? true : (stryCov_9fa48("1666"), false),
                code: "MISSING_INSTITUTION_ID",
                message: "Institution ID is required"
              }));
            }
          }
          logger.info(`Request to get selected participants count for institution: ${institutionId}`);
          const selectedCount = await ParticipantService.getSelectedParticipantsCount(institutionId);
          logger.info(`Successfully retrieved selected count: ${selectedCount}`);
          return res.status(200).json(stryMutAct_9fa48("1671") ? {} : (stryCov_9fa48("1671"), {
            success: stryMutAct_9fa48("1672") ? false : (stryCov_9fa48("1672"), true),
            data: stryMutAct_9fa48("1673") ? {} : (stryCov_9fa48("1673"), {
              count: selectedCount,
              institutionId
            }),
            message: `Retrieved selected participants count for institution ID: ${institutionId}`
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1675")) {
          {}
        } else {
          stryCov_9fa48("1675");
          logger.error(`Error in getSelectedParticipantsCount: ${error.stack}`);
          if (stryMutAct_9fa48("1678") ? false : stryMutAct_9fa48("1677") ? true : (stryCov_9fa48("1677", "1678"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1679")) {
              {}
            } else {
              stryCov_9fa48("1679");
              return res.status(error.status).json(stryMutAct_9fa48("1680") ? {} : (stryCov_9fa48("1680"), {
                success: stryMutAct_9fa48("1681") ? true : (stryCov_9fa48("1681"), false),
                code: error.code,
                message: error.getMessage(stryMutAct_9fa48("1684") ? req.lang && "fr" : stryMutAct_9fa48("1683") ? false : stryMutAct_9fa48("1682") ? true : (stryCov_9fa48("1682", "1683", "1684"), req.lang || "fr"))
              }));
            }
          } else {
            if (stryMutAct_9fa48("1686")) {
              {}
            } else {
              stryCov_9fa48("1686");
              const internalError = new GeneralInternalServerError();
              return res.status(internalError.status).json(stryMutAct_9fa48("1687") ? {} : (stryCov_9fa48("1687"), {
                success: stryMutAct_9fa48("1688") ? true : (stryCov_9fa48("1688"), false),
                code: internalError.code,
                message: internalError.getMessage(stryMutAct_9fa48("1691") ? req.lang && "fr" : stryMutAct_9fa48("1690") ? false : stryMutAct_9fa48("1689") ? true : (stryCov_9fa48("1689", "1690", "1691"), req.lang || "fr"))
              }));
            }
          }
        }
      }
    }
  }

  /**
   * @route GET /participants/selection-rate-comparison/:institutionId
   * @desc Get the selection rate comparison with previous month for an institution
   * @access Private
   */
  async getSelectionRateComparison(req, res) {
    if (stryMutAct_9fa48("1693")) {
      {}
    } else {
      stryCov_9fa48("1693");
      try {
        if (stryMutAct_9fa48("1694")) {
          {}
        } else {
          stryCov_9fa48("1694");
          const {
            institutionId
          } = req.params;
          if (stryMutAct_9fa48("1697") ? false : stryMutAct_9fa48("1696") ? true : stryMutAct_9fa48("1695") ? institutionId : (stryCov_9fa48("1695", "1696", "1697"), !institutionId)) {
            if (stryMutAct_9fa48("1698")) {
              {}
            } else {
              stryCov_9fa48("1698");
              return res.status(400).json(stryMutAct_9fa48("1699") ? {} : (stryCov_9fa48("1699"), {
                success: stryMutAct_9fa48("1700") ? true : (stryCov_9fa48("1700"), false),
                code: "MISSING_INSTITUTION_ID",
                message: "Institution ID is required"
              }));
            }
          }
          logger.info(`Request to get selection rate comparison for institution: ${institutionId}`);
          const comparisonData = await ParticipantService.getSelectionRateComparison(institutionId);
          logger.info(`Successfully calculated selection rate comparison: ${comparisonData.variationPercentage}%`);
          return res.status(200).json(stryMutAct_9fa48("1705") ? {} : (stryCov_9fa48("1705"), {
            success: stryMutAct_9fa48("1706") ? false : (stryCov_9fa48("1706"), true),
            data: comparisonData,
            message: `Retrieved selection rate comparison for institution ID: ${institutionId}`
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1708")) {
          {}
        } else {
          stryCov_9fa48("1708");
          logger.error(`Error in getSelectionRateComparison: ${error.stack}`);
          if (stryMutAct_9fa48("1711") ? false : stryMutAct_9fa48("1710") ? true : (stryCov_9fa48("1710", "1711"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1712")) {
              {}
            } else {
              stryCov_9fa48("1712");
              return res.status(error.status).json(stryMutAct_9fa48("1713") ? {} : (stryCov_9fa48("1713"), {
                success: stryMutAct_9fa48("1714") ? true : (stryCov_9fa48("1714"), false),
                code: error.code,
                message: error.getMessage(stryMutAct_9fa48("1717") ? req.lang && "fr" : stryMutAct_9fa48("1716") ? false : stryMutAct_9fa48("1715") ? true : (stryCov_9fa48("1715", "1716", "1717"), req.lang || "fr"))
              }));
            }
          } else {
            if (stryMutAct_9fa48("1719")) {
              {}
            } else {
              stryCov_9fa48("1719");
              const internalError = new GeneralInternalServerError();
              return res.status(internalError.status).json(stryMutAct_9fa48("1720") ? {} : (stryCov_9fa48("1720"), {
                success: stryMutAct_9fa48("1721") ? true : (stryCov_9fa48("1721"), false),
                code: internalError.code,
                message: internalError.getMessage(stryMutAct_9fa48("1724") ? req.lang && "fr" : stryMutAct_9fa48("1723") ? false : stryMutAct_9fa48("1722") ? true : (stryCov_9fa48("1722", "1723", "1724"), req.lang || "fr"))
              }));
            }
          }
        }
      }
    }
  }

  /**
   * @route GET /participants/by-phase/:institutionId
   * @desc Get the number of participants by phase and status for an institution
   * @access Private
   */
  async getParticipantsByPhase(req, res) {
    if (stryMutAct_9fa48("1726")) {
      {}
    } else {
      stryCov_9fa48("1726");
      try {
        if (stryMutAct_9fa48("1727")) {
          {}
        } else {
          stryCov_9fa48("1727");
          const {
            institutionId
          } = req.params;
          if (stryMutAct_9fa48("1730") ? false : stryMutAct_9fa48("1729") ? true : stryMutAct_9fa48("1728") ? institutionId : (stryCov_9fa48("1728", "1729", "1730"), !institutionId)) {
            if (stryMutAct_9fa48("1731")) {
              {}
            } else {
              stryCov_9fa48("1731");
              return res.status(400).json(stryMutAct_9fa48("1732") ? {} : (stryCov_9fa48("1732"), {
                success: stryMutAct_9fa48("1733") ? true : (stryCov_9fa48("1733"), false),
                code: "MISSING_INSTITUTION_ID",
                message: "Institution ID is required"
              }));
            }
          }
          logger.info(`Request to get participants by phase for institution: ${institutionId}`);
          const phaseData = await ParticipantService.getParticipantsByPhase(institutionId);
          logger.info(`Phase data successfully retrieved for institution: ${institutionId}`);
          return res.status(200).json(stryMutAct_9fa48("1738") ? {} : (stryCov_9fa48("1738"), {
            success: stryMutAct_9fa48("1739") ? false : (stryCov_9fa48("1739"), true),
            data: phaseData,
            message: `Participants retrieved by phase for institution ID: ${institutionId}`
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1741")) {
          {}
        } else {
          stryCov_9fa48("1741");
          logger.error(`Error in getParticipantsByPhase: ${error.stack}`);
          if (stryMutAct_9fa48("1744") ? false : stryMutAct_9fa48("1743") ? true : (stryCov_9fa48("1743", "1744"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1745")) {
              {}
            } else {
              stryCov_9fa48("1745");
              return res.status(error.status).json(stryMutAct_9fa48("1746") ? {} : (stryCov_9fa48("1746"), {
                success: stryMutAct_9fa48("1747") ? true : (stryCov_9fa48("1747"), false),
                code: error.code,
                message: error.getMessage(stryMutAct_9fa48("1750") ? req.lang && "fr" : stryMutAct_9fa48("1749") ? false : stryMutAct_9fa48("1748") ? true : (stryCov_9fa48("1748", "1749", "1750"), req.lang || "fr"))
              }));
            }
          } else {
            if (stryMutAct_9fa48("1752")) {
              {}
            } else {
              stryCov_9fa48("1752");
              const internalError = new GeneralInternalServerError();
              return res.status(internalError.status).json(stryMutAct_9fa48("1753") ? {} : (stryCov_9fa48("1753"), {
                success: stryMutAct_9fa48("1754") ? true : (stryCov_9fa48("1754"), false),
                code: internalError.code,
                message: internalError.getMessage(stryMutAct_9fa48("1757") ? req.lang && "fr" : stryMutAct_9fa48("1756") ? false : stryMutAct_9fa48("1755") ? true : (stryCov_9fa48("1755", "1756", "1757"), req.lang || "fr"))
              }));
            }
          }
        }
      }
    }
  }

  /**
   * @route GET /participants/evolution-status/:programId/:phaseId
   * @desc History of the evolution of the number of participants for a specific phase
   * @access Private
   */
  async getParticipantEvolutionStatus(req, res) {
    if (stryMutAct_9fa48("1759")) {
      {}
    } else {
      stryCov_9fa48("1759");
      try {
        if (stryMutAct_9fa48("1760")) {
          {}
        } else {
          stryCov_9fa48("1760");
          const {
            programId,
            phaseId
          } = req.params;
          if (stryMutAct_9fa48("1763") ? false : stryMutAct_9fa48("1762") ? true : stryMutAct_9fa48("1761") ? programId : (stryCov_9fa48("1761", "1762", "1763"), !programId)) {
            if (stryMutAct_9fa48("1764")) {
              {}
            } else {
              stryCov_9fa48("1764");
              return res.status(400).json(stryMutAct_9fa48("1765") ? {} : (stryCov_9fa48("1765"), {
                success: stryMutAct_9fa48("1766") ? true : (stryCov_9fa48("1766"), false),
                code: "MISSING_PROGRAM_ID",
                message: "Program ID is required"
              }));
            }
          }
          if (stryMutAct_9fa48("1771") ? false : stryMutAct_9fa48("1770") ? true : stryMutAct_9fa48("1769") ? phaseId : (stryCov_9fa48("1769", "1770", "1771"), !phaseId)) {
            if (stryMutAct_9fa48("1772")) {
              {}
            } else {
              stryCov_9fa48("1772");
              return res.status(400).json(stryMutAct_9fa48("1773") ? {} : (stryCov_9fa48("1773"), {
                success: stryMutAct_9fa48("1774") ? true : (stryCov_9fa48("1774"), false),
                code: "MISSING_PHASE_ID",
                message: "Phase ID is required"
              }));
            }
          }
          logger.info(`Request for participant evolution for program ${programId} and phase ${phaseId}`);
          const evolutionData = await ParticipantService.getParticipantEvolutionByProgramAndPhase(programId, phaseId);
          logger.info(`Evolution data successfully retrieved for program ${programId} and phase ${phaseId}`);
          return res.status(200).json(stryMutAct_9fa48("1779") ? {} : (stryCov_9fa48("1779"), {
            success: stryMutAct_9fa48("1780") ? false : (stryCov_9fa48("1780"), true),
            data: evolutionData,
            message: `Monthly participant evolution retrieved for program ${programId} and phase ${phaseId}`
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1782")) {
          {}
        } else {
          stryCov_9fa48("1782");
          logger.error(`Error in getParticipantEvolutionStatus: ${error.stack}`);
          if (stryMutAct_9fa48("1785") ? false : stryMutAct_9fa48("1784") ? true : (stryCov_9fa48("1784", "1785"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1786")) {
              {}
            } else {
              stryCov_9fa48("1786");
              return res.status(error.status).json(stryMutAct_9fa48("1787") ? {} : (stryCov_9fa48("1787"), {
                success: stryMutAct_9fa48("1788") ? true : (stryCov_9fa48("1788"), false),
                code: error.code,
                message: error.getMessage(stryMutAct_9fa48("1791") ? req.lang && "fr" : stryMutAct_9fa48("1790") ? false : stryMutAct_9fa48("1789") ? true : (stryCov_9fa48("1789", "1790", "1791"), req.lang || "fr"))
              }));
            }
          } else {
            if (stryMutAct_9fa48("1793")) {
              {}
            } else {
              stryCov_9fa48("1793");
              const internalError = new GeneralInternalServerError();
              return res.status(internalError.status).json(stryMutAct_9fa48("1794") ? {} : (stryCov_9fa48("1794"), {
                success: stryMutAct_9fa48("1795") ? true : (stryCov_9fa48("1795"), false),
                code: internalError.code,
                message: internalError.getMessage(stryMutAct_9fa48("1798") ? req.lang && "fr" : stryMutAct_9fa48("1797") ? false : stryMutAct_9fa48("1796") ? true : (stryCov_9fa48("1796", "1797", "1798"), req.lang || "fr"))
              }));
            }
          }
        }
      }
    }
  }
}
module.exports = new ParticipantController();