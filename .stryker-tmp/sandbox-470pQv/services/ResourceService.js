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
const Resources = require("../models/Resources");
const ProgramProject = require("../models/ProgramProject");
const mongoose = require("mongoose");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const ResourceNotFoundError = require("../exceptions/resource/ResourceNotFoundError");
const ProgramProjectNotFoundError = require("../exceptions/programProject/ProgramProjectNotFoundError");
const InvalidIdError = require("../exceptions/InvalidIdError");
const NeedRange = require("../models/NeedRange");

/**
 * Service class for Resources
 * Contains business logic for resource operations
 */
class ResourceService {
  /**
   * Get resource by programProjectId
   * @param {string} programProjectId - ID of the program project
   * @returns {Promise<Object>} Resource data
   */
  async getResourceByProgramProjectId(programProjectId) {
    if (stryMutAct_9fa48("10186")) {
      {}
    } else {
      stryCov_9fa48("10186");
      try {
        if (stryMutAct_9fa48("10187")) {
          {}
        } else {
          stryCov_9fa48("10187");
          // ID validation
          if (stryMutAct_9fa48("10190") ? false : stryMutAct_9fa48("10189") ? true : stryMutAct_9fa48("10188") ? mongoose.Types.ObjectId.isValid(programProjectId) : (stryCov_9fa48("10188", "10189", "10190"), !mongoose.Types.ObjectId.isValid(programProjectId))) {
            if (stryMutAct_9fa48("10191")) {
              {}
            } else {
              stryCov_9fa48("10191");
              logger.error(`Invalid programProject ID format: ${programProjectId}`);
              throw new InvalidIdError();
            }
          }

          // Check if programProject exists
          const programProject = await ProgramProject.findById(programProjectId);
          if (stryMutAct_9fa48("10195") ? false : stryMutAct_9fa48("10194") ? true : stryMutAct_9fa48("10193") ? programProject : (stryCov_9fa48("10193", "10194", "10195"), !programProject)) {
            if (stryMutAct_9fa48("10196")) {
              {}
            } else {
              stryCov_9fa48("10196");
              logger.error(`ProgramProject not found with ID: ${programProjectId}`);
              throw new ProgramProjectNotFoundError();
            }
          }

          // Retrieve the associated resource
          const resource = await Resources.findOne(stryMutAct_9fa48("10198") ? {} : (stryCov_9fa48("10198"), {
            programProjectId
          }));
          if (stryMutAct_9fa48("10201") ? false : stryMutAct_9fa48("10200") ? true : stryMutAct_9fa48("10199") ? resource : (stryCov_9fa48("10199", "10200", "10201"), !resource)) {
            if (stryMutAct_9fa48("10202")) {
              {}
            } else {
              stryCov_9fa48("10202");
              logger.error(`Resource not found for programProjectId: ${programProjectId}`);
              throw new ResourceNotFoundError();
            }
          }
          return resource;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10204")) {
          {}
        } else {
          stryCov_9fa48("10204");
          logger.error(`Error in getResourceByProgramProjectId: ${error.stack}`);
          if (stryMutAct_9fa48("10207") ? false : stryMutAct_9fa48("10206") ? true : (stryCov_9fa48("10206", "10207"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("10208")) {
              {}
            } else {
              stryCov_9fa48("10208");
              throw error;
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }

  /**
   * Calculate the ratio between allocated amount and estimated needs
   * @param {string} programProjectId - Program project ID
   * @returns {Promise<number>} Calculated ratio
   */
  async getAllocatedToEstimatedRatio(programProjectId) {
    if (stryMutAct_9fa48("10209")) {
      {}
    } else {
      stryCov_9fa48("10209");
      try {
        if (stryMutAct_9fa48("10210")) {
          {}
        } else {
          stryCov_9fa48("10210");
          const resource = await this.getResourceByProgramProjectId(programProjectId);
          let totalEstimated = 0;
          let totalAllowed = 0;

          // Process all variables to sum the amounts
          for (const variable of resource.variables) {
            if (stryMutAct_9fa48("10211")) {
              {}
            } else {
              stryCov_9fa48("10211");
              if (stryMutAct_9fa48("10213") ? false : stryMutAct_9fa48("10212") ? true : (stryCov_9fa48("10212", "10213"), variable.financial_needs)) {
                if (stryMutAct_9fa48("10214")) {
                  {}
                } else {
                  stryCov_9fa48("10214");
                  stryMutAct_9fa48("10215") ? totalEstimated -= variable.financial_needs.estimated || 0 : (stryCov_9fa48("10215"), totalEstimated += stryMutAct_9fa48("10218") ? variable.financial_needs.estimated && 0 : stryMutAct_9fa48("10217") ? false : stryMutAct_9fa48("10216") ? true : (stryCov_9fa48("10216", "10217", "10218"), variable.financial_needs.estimated || 0));
                  stryMutAct_9fa48("10219") ? totalAllowed -= variable.financial_needs.allowed || 0 : (stryCov_9fa48("10219"), totalAllowed += stryMutAct_9fa48("10222") ? variable.financial_needs.allowed && 0 : stryMutAct_9fa48("10221") ? false : stryMutAct_9fa48("10220") ? true : (stryCov_9fa48("10220", "10221", "10222"), variable.financial_needs.allowed || 0));
                }
              }
            }
          }

          // Avoid division by zero
          if (stryMutAct_9fa48("10225") ? totalEstimated !== 0 : stryMutAct_9fa48("10224") ? false : stryMutAct_9fa48("10223") ? true : (stryCov_9fa48("10223", "10224", "10225"), totalEstimated === 0)) {
            if (stryMutAct_9fa48("10226")) {
              {}
            } else {
              stryCov_9fa48("10226");
              return 0;
            }
          }

          // Calculate and return the ratio
          return stryMutAct_9fa48("10227") ? totalAllowed * totalEstimated : (stryCov_9fa48("10227"), totalAllowed / totalEstimated);
        }
      } catch (error) {
        if (stryMutAct_9fa48("10228")) {
          {}
        } else {
          stryCov_9fa48("10228");
          logger.error(`Error in getAllocatedToEstimatedRatio: ${error.stack}`);
          if (stryMutAct_9fa48("10231") ? false : stryMutAct_9fa48("10230") ? true : (stryCov_9fa48("10230", "10231"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("10232")) {
              {}
            } else {
              stryCov_9fa48("10232");
              throw error;
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }

  /**
   * Calculate the ratio between allocated amount and audited resources
   * @param {string} programProjectId - Program project ID
   * @returns {Promise<number>} Calculated ratio
   */
  async getAllocatedToAuditedRatio(programProjectId) {
    if (stryMutAct_9fa48("10233")) {
      {}
    } else {
      stryCov_9fa48("10233");
      try {
        if (stryMutAct_9fa48("10234")) {
          {}
        } else {
          stryCov_9fa48("10234");
          const resource = await this.getResourceByProgramProjectId(programProjectId);
          let totalAudited = 0;
          let totalAllowed = 0;

          // Process all variables to sum the amounts
          for (const variable of resource.variables) {
            if (stryMutAct_9fa48("10235")) {
              {}
            } else {
              stryCov_9fa48("10235");
              if (stryMutAct_9fa48("10237") ? false : stryMutAct_9fa48("10236") ? true : (stryCov_9fa48("10236", "10237"), variable.financial_needs)) {
                if (stryMutAct_9fa48("10238")) {
                  {}
                } else {
                  stryCov_9fa48("10238");
                  stryMutAct_9fa48("10239") ? totalAudited -= variable.financial_needs.audited || 0 : (stryCov_9fa48("10239"), totalAudited += stryMutAct_9fa48("10242") ? variable.financial_needs.audited && 0 : stryMutAct_9fa48("10241") ? false : stryMutAct_9fa48("10240") ? true : (stryCov_9fa48("10240", "10241", "10242"), variable.financial_needs.audited || 0));
                  stryMutAct_9fa48("10243") ? totalAllowed -= variable.financial_needs.allowed || 0 : (stryCov_9fa48("10243"), totalAllowed += stryMutAct_9fa48("10246") ? variable.financial_needs.allowed && 0 : stryMutAct_9fa48("10245") ? false : stryMutAct_9fa48("10244") ? true : (stryCov_9fa48("10244", "10245", "10246"), variable.financial_needs.allowed || 0));
                }
              }
            }
          }

          // Avoid division by zero
          if (stryMutAct_9fa48("10249") ? totalAudited !== 0 : stryMutAct_9fa48("10248") ? false : stryMutAct_9fa48("10247") ? true : (stryCov_9fa48("10247", "10248", "10249"), totalAudited === 0)) {
            if (stryMutAct_9fa48("10250")) {
              {}
            } else {
              stryCov_9fa48("10250");
              return 0;
            }
          }

          // Calculate and return the ratio
          return stryMutAct_9fa48("10251") ? totalAllowed * totalAudited : (stryCov_9fa48("10251"), totalAllowed / totalAudited);
        }
      } catch (error) {
        if (stryMutAct_9fa48("10252")) {
          {}
        } else {
          stryCov_9fa48("10252");
          logger.error(`Error in getAllocatedToAuditedRatio: ${error.stack}`);
          if (stryMutAct_9fa48("10255") ? false : stryMutAct_9fa48("10254") ? true : (stryCov_9fa48("10254", "10255"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("10256")) {
              {}
            } else {
              stryCov_9fa48("10256");
              throw error;
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }

  /**
   * Submit resource needs for a program project
   * @param {Object} payload - Resource submission payload
   * @returns {Promise<Object>} Created or updated resource
   */
  async submitResourceNeeds(payload) {
    if (stryMutAct_9fa48("10257")) {
      {}
    } else {
      stryCov_9fa48("10257");
      try {
        if (stryMutAct_9fa48("10258")) {
          {}
        } else {
          stryCov_9fa48("10258");
          const {
            programProjectId,
            variableId,
            imprintId,
            description,
            resourceType,
            materialItems = stryMutAct_9fa48("10259") ? ["Stryker was here"] : (stryCov_9fa48("10259"), []),
            financialItems = stryMutAct_9fa48("10260") ? ["Stryker was here"] : (stryCov_9fa48("10260"), [])
          } = payload;

          // Validate required fields
          if (stryMutAct_9fa48("10263") ? (!programProjectId || !variableId) && !resourceType : stryMutAct_9fa48("10262") ? false : stryMutAct_9fa48("10261") ? true : (stryCov_9fa48("10261", "10262", "10263"), (stryMutAct_9fa48("10265") ? !programProjectId && !variableId : stryMutAct_9fa48("10264") ? false : (stryCov_9fa48("10264", "10265"), (stryMutAct_9fa48("10266") ? programProjectId : (stryCov_9fa48("10266"), !programProjectId)) || (stryMutAct_9fa48("10267") ? variableId : (stryCov_9fa48("10267"), !variableId)))) || (stryMutAct_9fa48("10268") ? resourceType : (stryCov_9fa48("10268"), !resourceType)))) {
            if (stryMutAct_9fa48("10269")) {
              {}
            } else {
              stryCov_9fa48("10269");
              throw new Error("programProjectId, variableId and resourceType are required");
            }
          }

          // Validate resource type
          if (stryMutAct_9fa48("10273") ? false : stryMutAct_9fa48("10272") ? true : stryMutAct_9fa48("10271") ? ["material", "financial", "both"].includes(resourceType) : (stryCov_9fa48("10271", "10272", "10273"), !(stryMutAct_9fa48("10274") ? [] : (stryCov_9fa48("10274"), ["material", "financial", "both"])).includes(resourceType))) {
            if (stryMutAct_9fa48("10278")) {
              {}
            } else {
              stryCov_9fa48("10278");
              throw new Error("Invalid resource type. Must be: material, financial, or both");
            }
          }

          // Validate material items if provided
          if (stryMutAct_9fa48("10282") ? resourceType === "material" && resourceType === "both" : stryMutAct_9fa48("10281") ? false : stryMutAct_9fa48("10280") ? true : (stryCov_9fa48("10280", "10281", "10282"), (stryMutAct_9fa48("10284") ? resourceType !== "material" : stryMutAct_9fa48("10283") ? false : (stryCov_9fa48("10283", "10284"), resourceType === "material")) || (stryMutAct_9fa48("10287") ? resourceType !== "both" : stryMutAct_9fa48("10286") ? false : (stryCov_9fa48("10286", "10287"), resourceType === "both")))) {
            if (stryMutAct_9fa48("10289")) {
              {}
            } else {
              stryCov_9fa48("10289");
              if (stryMutAct_9fa48("10292") ? !materialItems && materialItems.length === 0 : stryMutAct_9fa48("10291") ? false : stryMutAct_9fa48("10290") ? true : (stryCov_9fa48("10290", "10291", "10292"), (stryMutAct_9fa48("10293") ? materialItems : (stryCov_9fa48("10293"), !materialItems)) || (stryMutAct_9fa48("10295") ? materialItems.length !== 0 : stryMutAct_9fa48("10294") ? false : (stryCov_9fa48("10294", "10295"), materialItems.length === 0)))) {
                if (stryMutAct_9fa48("10296")) {
                  {}
                } else {
                  stryCov_9fa48("10296");
                  throw new Error("At least one material item is required for the 'material' or 'both' type");
                }
              }

              // Validate each material item
              for (const item of materialItems) {
                if (stryMutAct_9fa48("10298")) {
                  {}
                } else {
                  stryCov_9fa48("10298");
                  if (stryMutAct_9fa48("10301") ? (!item.name || !item.quantity) && !item.priceRangeId : stryMutAct_9fa48("10300") ? false : stryMutAct_9fa48("10299") ? true : (stryCov_9fa48("10299", "10300", "10301"), (stryMutAct_9fa48("10303") ? !item.name && !item.quantity : stryMutAct_9fa48("10302") ? false : (stryCov_9fa48("10302", "10303"), (stryMutAct_9fa48("10304") ? item.name : (stryCov_9fa48("10304"), !item.name)) || (stryMutAct_9fa48("10305") ? item.quantity : (stryCov_9fa48("10305"), !item.quantity)))) || (stryMutAct_9fa48("10306") ? item.priceRangeId : (stryCov_9fa48("10306"), !item.priceRangeId)))) {
                    if (stryMutAct_9fa48("10307")) {
                      {}
                    } else {
                      stryCov_9fa48("10307");
                      throw new Error("Each material item must have a name, a quantity and a priceRangeId");
                    }
                  }

                  // Verify that the price range exists
                  const priceRange = await NeedRange.findById(item.priceRangeId);
                  if (stryMutAct_9fa48("10311") ? false : stryMutAct_9fa48("10310") ? true : stryMutAct_9fa48("10309") ? priceRange : (stryCov_9fa48("10309", "10310", "10311"), !priceRange)) {
                    if (stryMutAct_9fa48("10312")) {
                      {}
                    } else {
                      stryCov_9fa48("10312");
                      throw new Error(`Price range not found: ${item.priceRangeId}`);
                    }
                  }
                }
              }
            }
          }

          // Validate financial items if provided
          if (stryMutAct_9fa48("10316") ? resourceType === "financial" && resourceType === "both" : stryMutAct_9fa48("10315") ? false : stryMutAct_9fa48("10314") ? true : (stryCov_9fa48("10314", "10315", "10316"), (stryMutAct_9fa48("10318") ? resourceType !== "financial" : stryMutAct_9fa48("10317") ? false : (stryCov_9fa48("10317", "10318"), resourceType === "financial")) || (stryMutAct_9fa48("10321") ? resourceType !== "both" : stryMutAct_9fa48("10320") ? false : (stryCov_9fa48("10320", "10321"), resourceType === "both")))) {
            if (stryMutAct_9fa48("10323")) {
              {}
            } else {
              stryCov_9fa48("10323");
              if (stryMutAct_9fa48("10326") ? !financialItems && financialItems.length === 0 : stryMutAct_9fa48("10325") ? false : stryMutAct_9fa48("10324") ? true : (stryCov_9fa48("10324", "10325", "10326"), (stryMutAct_9fa48("10327") ? financialItems : (stryCov_9fa48("10327"), !financialItems)) || (stryMutAct_9fa48("10329") ? financialItems.length !== 0 : stryMutAct_9fa48("10328") ? false : (stryCov_9fa48("10328", "10329"), financialItems.length === 0)))) {
                if (stryMutAct_9fa48("10330")) {
                  {}
                } else {
                  stryCov_9fa48("10330");
                  throw new Error("At least one financial item is required for the 'financial' or 'both' type");
                }
              }

              // Validate each financial item
              for (const item of financialItems) {
                if (stryMutAct_9fa48("10332")) {
                  {}
                } else {
                  stryCov_9fa48("10332");
                  if (stryMutAct_9fa48("10335") ? (!item.description || typeof item.price !== "number") && item.price < 0 : stryMutAct_9fa48("10334") ? false : stryMutAct_9fa48("10333") ? true : (stryCov_9fa48("10333", "10334", "10335"), (stryMutAct_9fa48("10337") ? !item.description && typeof item.price !== "number" : stryMutAct_9fa48("10336") ? false : (stryCov_9fa48("10336", "10337"), (stryMutAct_9fa48("10338") ? item.description : (stryCov_9fa48("10338"), !item.description)) || (stryMutAct_9fa48("10340") ? typeof item.price === "number" : stryMutAct_9fa48("10339") ? false : (stryCov_9fa48("10339", "10340"), typeof item.price !== "number")))) || (stryMutAct_9fa48("10344") ? item.price >= 0 : stryMutAct_9fa48("10343") ? item.price <= 0 : stryMutAct_9fa48("10342") ? false : (stryCov_9fa48("10342", "10343", "10344"), item.price < 0)))) {
                    if (stryMutAct_9fa48("10345")) {
                      {}
                    } else {
                      stryCov_9fa48("10345");
                      throw new Error("Each financial item must have a description and a valid price");
                    }
                  }
                }
              }
            }
          }

          // Find existing resource document
          let resourceDoc = await Resources.findOne(stryMutAct_9fa48("10347") ? {} : (stryCov_9fa48("10347"), {
            programProjectId
          }));
          if (stryMutAct_9fa48("10350") ? false : stryMutAct_9fa48("10349") ? true : stryMutAct_9fa48("10348") ? resourceDoc : (stryCov_9fa48("10348", "10349", "10350"), !resourceDoc)) {
            if (stryMutAct_9fa48("10351")) {
              {}
            } else {
              stryCov_9fa48("10351");
              // Create new resource document
              resourceDoc = new Resources(stryMutAct_9fa48("10352") ? {} : (stryCov_9fa48("10352"), {
                programProjectId,
                variables: stryMutAct_9fa48("10353") ? ["Stryker was here"] : (stryCov_9fa48("10353"), [])
              }));
            }
          }

          // Check if variable already exists
          const existingVariableIndex = resourceDoc.variables.findIndex(stryMutAct_9fa48("10354") ? () => undefined : (stryCov_9fa48("10354"), v => stryMutAct_9fa48("10357") ? v.variableId.toString() !== variableId.toString() : stryMutAct_9fa48("10356") ? false : stryMutAct_9fa48("10355") ? true : (stryCov_9fa48("10355", "10356", "10357"), v.variableId.toString() === variableId.toString())));
          const variableData = stryMutAct_9fa48("10358") ? {} : (stryCov_9fa48("10358"), {
            variableId,
            imprintId,
            description,
            resourceType,
            materialItems: (stryMutAct_9fa48("10361") ? resourceType === "material" && resourceType === "both" : stryMutAct_9fa48("10360") ? false : stryMutAct_9fa48("10359") ? true : (stryCov_9fa48("10359", "10360", "10361"), (stryMutAct_9fa48("10363") ? resourceType !== "material" : stryMutAct_9fa48("10362") ? false : (stryCov_9fa48("10362", "10363"), resourceType === "material")) || (stryMutAct_9fa48("10366") ? resourceType !== "both" : stryMutAct_9fa48("10365") ? false : (stryCov_9fa48("10365", "10366"), resourceType === "both")))) ? materialItems : stryMutAct_9fa48("10368") ? ["Stryker was here"] : (stryCov_9fa48("10368"), []),
            financialItems: (stryMutAct_9fa48("10371") ? resourceType === "financial" && resourceType === "both" : stryMutAct_9fa48("10370") ? false : stryMutAct_9fa48("10369") ? true : (stryCov_9fa48("10369", "10370", "10371"), (stryMutAct_9fa48("10373") ? resourceType !== "financial" : stryMutAct_9fa48("10372") ? false : (stryCov_9fa48("10372", "10373"), resourceType === "financial")) || (stryMutAct_9fa48("10376") ? resourceType !== "both" : stryMutAct_9fa48("10375") ? false : (stryCov_9fa48("10375", "10376"), resourceType === "both")))) ? financialItems : stryMutAct_9fa48("10378") ? ["Stryker was here"] : (stryCov_9fa48("10378"), [])
          });
          if (stryMutAct_9fa48("10382") ? existingVariableIndex < 0 : stryMutAct_9fa48("10381") ? existingVariableIndex > 0 : stryMutAct_9fa48("10380") ? false : stryMutAct_9fa48("10379") ? true : (stryCov_9fa48("10379", "10380", "10381", "10382"), existingVariableIndex >= 0)) {
            if (stryMutAct_9fa48("10383")) {
              {}
            } else {
              stryCov_9fa48("10383");
              // Update existing variable
              resourceDoc.variables[existingVariableIndex] = stryMutAct_9fa48("10384") ? {} : (stryCov_9fa48("10384"), {
                ...resourceDoc.variables[existingVariableIndex],
                ...variableData
              });
            }
          } else {
            if (stryMutAct_9fa48("10385")) {
              {}
            } else {
              stryCov_9fa48("10385");
              // Add new variable
              resourceDoc.variables.push(variableData);
            }
          }

          // Save the document
          await resourceDoc.save();
          logger.info(`Resource needs submitted successfully for programProject: ${programProjectId}, variable: ${variableId}`);
          return resourceDoc;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10387")) {
          {}
        } else {
          stryCov_9fa48("10387");
          logger.error(`Error submitting resource needs: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get resource needs for a program project
   * @param {string} programProjectId - Program project ID
   * @returns {Promise<Object>} Resource needs
   */
  async getResourceNeeds(programProjectId) {
    if (stryMutAct_9fa48("10389")) {
      {}
    } else {
      stryCov_9fa48("10389");
      try {
        if (stryMutAct_9fa48("10390")) {
          {}
        } else {
          stryCov_9fa48("10390");
          const resourceDoc = await Resources.findOne(stryMutAct_9fa48("10391") ? {} : (stryCov_9fa48("10391"), {
            programProjectId
          })).populate("variables.variableId", "name").populate("variables.imprintId", "name").populate("variables.materialItems.priceRangeId");
          if (stryMutAct_9fa48("10399") ? false : stryMutAct_9fa48("10398") ? true : stryMutAct_9fa48("10397") ? resourceDoc : (stryCov_9fa48("10397", "10398", "10399"), !resourceDoc)) {
            if (stryMutAct_9fa48("10400")) {
              {}
            } else {
              stryCov_9fa48("10400");
              return stryMutAct_9fa48("10401") ? {} : (stryCov_9fa48("10401"), {
                programProjectId,
                variables: stryMutAct_9fa48("10402") ? ["Stryker was here"] : (stryCov_9fa48("10402"), [])
              });
            }
          }
          return resourceDoc;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10403")) {
          {}
        } else {
          stryCov_9fa48("10403");
          logger.error(`Error getting resource needs: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get resource needs by variable
   * @param {string} programProjectId - Program project ID
   * @param {string} variableId - Variable ID
   * @returns {Promise<Object>} Variable resource needs
   */
  async getResourceNeedsByVariable(programProjectId, variableId) {
    if (stryMutAct_9fa48("10405")) {
      {}
    } else {
      stryCov_9fa48("10405");
      try {
        if (stryMutAct_9fa48("10406")) {
          {}
        } else {
          stryCov_9fa48("10406");
          const resourceDoc = await Resources.findOne(stryMutAct_9fa48("10407") ? {} : (stryCov_9fa48("10407"), {
            programProjectId
          })).populate("variables.variableId", "name").populate("variables.imprintId", "name").populate("variables.materialItems.priceRangeId");
          if (stryMutAct_9fa48("10415") ? false : stryMutAct_9fa48("10414") ? true : stryMutAct_9fa48("10413") ? resourceDoc : (stryCov_9fa48("10413", "10414", "10415"), !resourceDoc)) {
            if (stryMutAct_9fa48("10416")) {
              {}
            } else {
              stryCov_9fa48("10416");
              return null;
            }
          }
          const variable = resourceDoc.variables.find(stryMutAct_9fa48("10417") ? () => undefined : (stryCov_9fa48("10417"), v => stryMutAct_9fa48("10420") ? v.variableId._id.toString() !== variableId.toString() : stryMutAct_9fa48("10419") ? false : stryMutAct_9fa48("10418") ? true : (stryCov_9fa48("10418", "10419", "10420"), v.variableId._id.toString() === variableId.toString())));
          return stryMutAct_9fa48("10423") ? variable && null : stryMutAct_9fa48("10422") ? false : stryMutAct_9fa48("10421") ? true : (stryCov_9fa48("10421", "10422", "10423"), variable || null);
        }
      } catch (error) {
        if (stryMutAct_9fa48("10424")) {
          {}
        } else {
          stryCov_9fa48("10424");
          logger.error(`Error getting resource needs by variable: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Delete resource needs for a variable
   * @param {string} programProjectId - Program project ID
   * @param {string} variableId - Variable ID
   * @returns {Promise<Object>} Updated resource document
   */
  async deleteResourceNeedsByVariable(programProjectId, variableId) {
    if (stryMutAct_9fa48("10426")) {
      {}
    } else {
      stryCov_9fa48("10426");
      try {
        if (stryMutAct_9fa48("10427")) {
          {}
        } else {
          stryCov_9fa48("10427");
          const resourceDoc = await Resources.findOne(stryMutAct_9fa48("10428") ? {} : (stryCov_9fa48("10428"), {
            programProjectId
          }));
          if (stryMutAct_9fa48("10431") ? false : stryMutAct_9fa48("10430") ? true : stryMutAct_9fa48("10429") ? resourceDoc : (stryCov_9fa48("10429", "10430", "10431"), !resourceDoc)) {
            if (stryMutAct_9fa48("10432")) {
              {}
            } else {
              stryCov_9fa48("10432");
              throw new Error("Resource document not found");
            }
          }

          // Remove the variable
          resourceDoc.variables = stryMutAct_9fa48("10434") ? resourceDoc.variables : (stryCov_9fa48("10434"), resourceDoc.variables.filter(stryMutAct_9fa48("10435") ? () => undefined : (stryCov_9fa48("10435"), v => stryMutAct_9fa48("10438") ? v.variableId.toString() === variableId.toString() : stryMutAct_9fa48("10437") ? false : stryMutAct_9fa48("10436") ? true : (stryCov_9fa48("10436", "10437", "10438"), v.variableId.toString() !== variableId.toString()))));
          await resourceDoc.save();
          logger.info(`Resource needs deleted for programProject: ${programProjectId}, variable: ${variableId}`);
          return resourceDoc;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10440")) {
          {}
        } else {
          stryCov_9fa48("10440");
          logger.error(`Error deleting resource needs: ${error.message}`);
          throw error;
        }
      }
    }
  }
}
module.exports = new ResourceService();