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
const StandardFieldRepository = require("../repositories/StandardFieldRepository");
const logger = require("../logger");
const {
  StandardFieldMissingNameError,
  StandardFieldMissingDescriptionError,
  StandardFieldMissingTypeError,
  StandardFieldInvalidTypeError,
  StandardFieldAlreadyExistsError
} = require("../exceptions/standardField");

/**
 * Controller for standard fields management
 */
class StandardFieldController {
  /**
   * Create a new standard field
   * @param {Object} req - Express Request
   * @param {Object} res - Express Response
   * @returns {Object} Response with created standard field
   */
  async create(req, res) {
    if (stryMutAct_9fa48("3410")) {
      {}
    } else {
      stryCov_9fa48("3410");
      try {
        if (stryMutAct_9fa48("3411")) {
          {}
        } else {
          stryCov_9fa48("3411");
          logger.info("Creating a new standard field");

          // Validation of required fields
          if (stryMutAct_9fa48("3415") ? false : stryMutAct_9fa48("3414") ? true : stryMutAct_9fa48("3413") ? req.body.name : (stryCov_9fa48("3413", "3414", "3415"), !req.body.name)) {
            if (stryMutAct_9fa48("3416")) {
              {}
            } else {
              stryCov_9fa48("3416");
              throw new StandardFieldMissingNameError();
            }
          }
          if (stryMutAct_9fa48("3419") ? !req.body.description && req.body.description.trim() === "" : stryMutAct_9fa48("3418") ? false : stryMutAct_9fa48("3417") ? true : (stryCov_9fa48("3417", "3418", "3419"), (stryMutAct_9fa48("3420") ? req.body.description : (stryCov_9fa48("3420"), !req.body.description)) || (stryMutAct_9fa48("3422") ? req.body.description.trim() !== "" : stryMutAct_9fa48("3421") ? false : (stryCov_9fa48("3421", "3422"), (stryMutAct_9fa48("3423") ? req.body.description : (stryCov_9fa48("3423"), req.body.description.trim())) === "")))) {
            if (stryMutAct_9fa48("3425")) {
              {}
            } else {
              stryCov_9fa48("3425");
              throw new StandardFieldMissingDescriptionError();
            }
          }
          if (stryMutAct_9fa48("3428") ? false : stryMutAct_9fa48("3427") ? true : stryMutAct_9fa48("3426") ? req.body.type : (stryCov_9fa48("3426", "3427", "3428"), !req.body.type)) {
            if (stryMutAct_9fa48("3429")) {
              {}
            } else {
              stryCov_9fa48("3429");
              throw new StandardFieldMissingTypeError();
            }
          }

          // Validation of the type
          const validTypes = stryMutAct_9fa48("3430") ? [] : (stryCov_9fa48("3430"), ["TEXT", "NUMBER", "DATE", "BOOLEAN", "SELECT", "MULTI_SELECT", "RANGE", "EMAIL", "PHONE", "URL"]);
          if (stryMutAct_9fa48("3443") ? false : stryMutAct_9fa48("3442") ? true : stryMutAct_9fa48("3441") ? validTypes.includes(req.body.type) : (stryCov_9fa48("3441", "3442", "3443"), !validTypes.includes(req.body.type))) {
            if (stryMutAct_9fa48("3444")) {
              {}
            } else {
              stryCov_9fa48("3444");
              throw new StandardFieldInvalidTypeError();
            }
          }

          // Check if a field with the same name already exists
          const existingField = await StandardFieldRepository.findByName(req.body.name);
          if (stryMutAct_9fa48("3446") ? false : stryMutAct_9fa48("3445") ? true : (stryCov_9fa48("3445", "3446"), existingField)) {
            if (stryMutAct_9fa48("3447")) {
              {}
            } else {
              stryCov_9fa48("3447");
              throw new StandardFieldAlreadyExistsError();
            }
          }
          const standardField = await StandardFieldRepository.create(req.body);
          logger.info(`Standard field created successfully: ${standardField._id}`);
          return res.status(201).json(stryMutAct_9fa48("3449") ? {} : (stryCov_9fa48("3449"), {
            success: stryMutAct_9fa48("3450") ? false : (stryCov_9fa48("3450"), true),
            message: "Standard field created successfully",
            data: standardField
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("3452")) {
          {}
        } else {
          stryCov_9fa48("3452");
          logger.error(`Error creating standard field: ${error.message}`);

          // If the error is a CustomError, use its status code and message
          if (stryMutAct_9fa48("3455") ? false : stryMutAct_9fa48("3454") ? true : (stryCov_9fa48("3454", "3455"), error.code)) {
            if (stryMutAct_9fa48("3456")) {
              {}
            } else {
              stryCov_9fa48("3456");
              return res.status(error.status).json(stryMutAct_9fa48("3457") ? {} : (stryCov_9fa48("3457"), {
                success: stryMutAct_9fa48("3458") ? true : (stryCov_9fa48("3458"), false),
                code: error.code,
                message: error.getMessage()
              }));
            }
          }

          // Otherwise, return 500
          return res.status(500).json(stryMutAct_9fa48("3459") ? {} : (stryCov_9fa48("3459"), {
            success: stryMutAct_9fa48("3460") ? true : (stryCov_9fa48("3460"), false),
            code: "SERVER_ERROR",
            message: "Error creating standard field"
          }));
        }
      }
    }
  }

  /**
   * Get all standard fields
   * @param {Object} req - Express Request
   * @param {Object} res - Express Response
   * @returns {Object} Response with list of standard fields
   */
  async getAll(req, res) {
    if (stryMutAct_9fa48("3463")) {
      {}
    } else {
      stryCov_9fa48("3463");
      try {
        if (stryMutAct_9fa48("3464")) {
          {}
        } else {
          stryCov_9fa48("3464");
          logger.info("Retrieving all standard fields");
          const standardFields = await StandardFieldRepository.findAll();
          return res.status(200).json(stryMutAct_9fa48("3466") ? {} : (stryCov_9fa48("3466"), {
            success: stryMutAct_9fa48("3467") ? false : (stryCov_9fa48("3467"), true),
            message: "Standard fields retrieved successfully",
            data: standardFields
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("3469")) {
          {}
        } else {
          stryCov_9fa48("3469");
          logger.error(`Error retrieving standard fields: ${error.message}`);
          return res.status(500).json(stryMutAct_9fa48("3471") ? {} : (stryCov_9fa48("3471"), {
            success: stryMutAct_9fa48("3472") ? true : (stryCov_9fa48("3472"), false),
            message: "Error retrieving standard fields",
            error: "SERVER_ERROR"
          }));
        }
      }
    }
  }

  /**
   * Get a standard field by ID
   * @param {Object} req - Express Request
   * @param {Object} res - Express Response
   * @returns {Object} Response with the standard field
   */
  async getById(req, res) {
    if (stryMutAct_9fa48("3475")) {
      {}
    } else {
      stryCov_9fa48("3475");
      try {
        if (stryMutAct_9fa48("3476")) {
          {}
        } else {
          stryCov_9fa48("3476");
          const {
            id
          } = req.params;
          logger.info(`Retrieving standard field with ID: ${id}`);
          const standardField = await StandardFieldRepository.findById(id);
          if (stryMutAct_9fa48("3480") ? false : stryMutAct_9fa48("3479") ? true : stryMutAct_9fa48("3478") ? standardField : (stryCov_9fa48("3478", "3479", "3480"), !standardField)) {
            if (stryMutAct_9fa48("3481")) {
              {}
            } else {
              stryCov_9fa48("3481");
              return res.status(404).json(stryMutAct_9fa48("3482") ? {} : (stryCov_9fa48("3482"), {
                success: stryMutAct_9fa48("3483") ? true : (stryCov_9fa48("3483"), false),
                message: "Standard field not found",
                error: "STANDARD_FIELD_NOT_FOUND"
              }));
            }
          }
          return res.status(200).json(stryMutAct_9fa48("3486") ? {} : (stryCov_9fa48("3486"), {
            success: stryMutAct_9fa48("3487") ? false : (stryCov_9fa48("3487"), true),
            message: "Standard field retrieved successfully",
            data: standardField
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("3489")) {
          {}
        } else {
          stryCov_9fa48("3489");
          logger.error(`Error retrieving standard field: ${error.message}`);
          return res.status(500).json(stryMutAct_9fa48("3491") ? {} : (stryCov_9fa48("3491"), {
            success: stryMutAct_9fa48("3492") ? true : (stryCov_9fa48("3492"), false),
            message: "Error retrieving standard field",
            error: "SERVER_ERROR"
          }));
        }
      }
    }
  }

  /**
   * Update a standard field
   * @param {Object} req - Express Request
   * @param {Object} res - Express Response
   * @returns {Object} Response with the updated standard field
   */
  async update(req, res) {
    if (stryMutAct_9fa48("3495")) {
      {}
    } else {
      stryCov_9fa48("3495");
      try {
        if (stryMutAct_9fa48("3496")) {
          {}
        } else {
          stryCov_9fa48("3496");
          const {
            id
          } = req.params;
          logger.info(`Updating standard field with ID: ${id}`);

          // Check if the field exists
          const existingField = await StandardFieldRepository.findById(id);
          if (stryMutAct_9fa48("3500") ? false : stryMutAct_9fa48("3499") ? true : stryMutAct_9fa48("3498") ? existingField : (stryCov_9fa48("3498", "3499", "3500"), !existingField)) {
            if (stryMutAct_9fa48("3501")) {
              {}
            } else {
              stryCov_9fa48("3501");
              return res.status(404).json(stryMutAct_9fa48("3502") ? {} : (stryCov_9fa48("3502"), {
                success: stryMutAct_9fa48("3503") ? true : (stryCov_9fa48("3503"), false),
                message: "Standard field not found",
                error: "STANDARD_FIELD_NOT_FOUND"
              }));
            }
          }

          // Check if the new name is not already taken by another field
          if (stryMutAct_9fa48("3508") ? req.body.name || req.body.name !== existingField.name : stryMutAct_9fa48("3507") ? false : stryMutAct_9fa48("3506") ? true : (stryCov_9fa48("3506", "3507", "3508"), req.body.name && (stryMutAct_9fa48("3510") ? req.body.name === existingField.name : stryMutAct_9fa48("3509") ? true : (stryCov_9fa48("3509", "3510"), req.body.name !== existingField.name)))) {
            if (stryMutAct_9fa48("3511")) {
              {}
            } else {
              stryCov_9fa48("3511");
              const nameExists = await StandardFieldRepository.findByName(req.body.name);
              if (stryMutAct_9fa48("3514") ? nameExists || nameExists._id.toString() !== id : stryMutAct_9fa48("3513") ? false : stryMutAct_9fa48("3512") ? true : (stryCov_9fa48("3512", "3513", "3514"), nameExists && (stryMutAct_9fa48("3516") ? nameExists._id.toString() === id : stryMutAct_9fa48("3515") ? true : (stryCov_9fa48("3515", "3516"), nameExists._id.toString() !== id)))) {
                if (stryMutAct_9fa48("3517")) {
                  {}
                } else {
                  stryCov_9fa48("3517");
                  throw new CustomError("STANDARD_FIELD_NAME_ALREADY_EXISTS", 400, stryMutAct_9fa48("3519") ? {} : (stryCov_9fa48("3519"), {
                    en: `Standard field with name '${req.body.name}' already exists`,
                    fr: `Un champ standard avec le nom '${req.body.name}' existe déjà`
                  }));
                }
              }
            }
          }
          const updatedField = await StandardFieldRepository.update(id, req.body);
          logger.info(`Standard field updated successfully: ${id}`);
          return res.status(200).json(stryMutAct_9fa48("3523") ? {} : (stryCov_9fa48("3523"), {
            success: stryMutAct_9fa48("3524") ? false : (stryCov_9fa48("3524"), true),
            message: "Standard field updated successfully",
            data: updatedField
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("3526")) {
          {}
        } else {
          stryCov_9fa48("3526");
          logger.error(`Error updating standard field: ${error.message}`);
          return res.status(stryMutAct_9fa48("3530") ? error.statusCode && 500 : stryMutAct_9fa48("3529") ? false : stryMutAct_9fa48("3528") ? true : (stryCov_9fa48("3528", "3529", "3530"), error.statusCode || 500)).json(stryMutAct_9fa48("3531") ? {} : (stryCov_9fa48("3531"), {
            success: stryMutAct_9fa48("3532") ? true : (stryCov_9fa48("3532"), false),
            message: error.message,
            error: stryMutAct_9fa48("3535") ? error.code && "SERVER_ERROR" : stryMutAct_9fa48("3534") ? false : stryMutAct_9fa48("3533") ? true : (stryCov_9fa48("3533", "3534", "3535"), error.code || "SERVER_ERROR")
          }));
        }
      }
    }
  }

  /**
   * Delete a standard field
   * @param {Object} req - Express Request
   * @param {Object} res - Express Response
   * @returns {Object} Confirmation response
   */
  async delete(req, res) {
    if (stryMutAct_9fa48("3537")) {
      {}
    } else {
      stryCov_9fa48("3537");
      try {
        if (stryMutAct_9fa48("3538")) {
          {}
        } else {
          stryCov_9fa48("3538");
          const {
            id
          } = req.params;
          logger.info(`Deleting standard field with ID: ${id}`);

          // Check if the field exists
          const existingField = await StandardFieldRepository.findById(id);
          if (stryMutAct_9fa48("3542") ? false : stryMutAct_9fa48("3541") ? true : stryMutAct_9fa48("3540") ? existingField : (stryCov_9fa48("3540", "3541", "3542"), !existingField)) {
            if (stryMutAct_9fa48("3543")) {
              {}
            } else {
              stryCov_9fa48("3543");
              return res.status(404).json(stryMutAct_9fa48("3544") ? {} : (stryCov_9fa48("3544"), {
                success: stryMutAct_9fa48("3545") ? true : (stryCov_9fa48("3545"), false),
                message: "Standard field not found",
                error: "STANDARD_FIELD_NOT_FOUND"
              }));
            }
          }

          // Check if the field is used in eligibility criteria
          // This check would require access to the eligibility criteria repository
          // Implementation to be completed if necessary

          await StandardFieldRepository.delete(id);
          logger.info(`Standard field deleted successfully: ${id}`);
          return res.status(200).json(stryMutAct_9fa48("3549") ? {} : (stryCov_9fa48("3549"), {
            success: stryMutAct_9fa48("3550") ? false : (stryCov_9fa48("3550"), true),
            message: "Standard field deleted successfully"
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("3552")) {
          {}
        } else {
          stryCov_9fa48("3552");
          logger.error(`Error deleting standard field: ${error.message}`);
          return res.status(500).json(stryMutAct_9fa48("3554") ? {} : (stryCov_9fa48("3554"), {
            success: stryMutAct_9fa48("3555") ? true : (stryCov_9fa48("3555"), false),
            message: "Error deleting standard field",
            error: "SERVER_ERROR"
          }));
        }
      }
    }
  }
}
module.exports = new StandardFieldController();