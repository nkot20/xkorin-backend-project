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
const certificateTemplateService = require("../services/CertificateTemplateService");
const logger = require("../logger");
const fs = require("fs");
const path = require("path");
const {
  processFile
} = require("../middlewares/secureUpload.middleware");

/**
 * Error response handler
 * @param {Object} res - Express response object
 * @param {Error} error - Error object
 * @param {String} lang - Language code for error message
 */
const handleErrorResponse = (res, error, lang = "fr") => {
  if (stryMutAct_9fa48("437")) {
    {}
  } else {
    stryCov_9fa48("437");
    const statusCode = stryMutAct_9fa48("440") ? error.statusCode && 500 : stryMutAct_9fa48("439") ? false : stryMutAct_9fa48("438") ? true : (stryCov_9fa48("438", "439", "440"), error.statusCode || 500);
    const message = stryMutAct_9fa48("443") ? error.message && (lang === "fr" ? "Une erreur est survenue" : "An error occurred") : stryMutAct_9fa48("442") ? false : stryMutAct_9fa48("441") ? true : (stryCov_9fa48("441", "442", "443"), error.message || ((stryMutAct_9fa48("446") ? lang !== "fr" : stryMutAct_9fa48("445") ? false : stryMutAct_9fa48("444") ? true : (stryCov_9fa48("444", "445", "446"), lang === "fr")) ? "Une erreur est survenue" : "An error occurred"));
    return res.status(statusCode).json(stryMutAct_9fa48("450") ? {} : (stryCov_9fa48("450"), {
      success: stryMutAct_9fa48("451") ? true : (stryCov_9fa48("451"), false),
      message
    }));
  }
};

/**
 * Controller for certificate template operations
 */
class CertificateTemplateController {
  /**
   * Get all certificate templates
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllTemplates(req, res) {
    if (stryMutAct_9fa48("452")) {
      {}
    } else {
      stryCov_9fa48("452");
      try {
        if (stryMutAct_9fa48("453")) {
          {}
        } else {
          stryCov_9fa48("453");
          const templates = await certificateTemplateService.getAllTemplates();
          return res.status(200).json(stryMutAct_9fa48("454") ? {} : (stryCov_9fa48("454"), {
            templates
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("455")) {
          {}
        } else {
          stryCov_9fa48("455");
          handleErrorResponse(res, error, req.lang);
        }
      }
    }
  }

  /**
   * Get template by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getTemplateById(req, res) {
    if (stryMutAct_9fa48("456")) {
      {}
    } else {
      stryCov_9fa48("456");
      try {
        if (stryMutAct_9fa48("457")) {
          {}
        } else {
          stryCov_9fa48("457");
          const {
            id
          } = req.params;
          const template = await certificateTemplateService.getTemplateById(id);
          return res.status(200).json(stryMutAct_9fa48("458") ? {} : (stryCov_9fa48("458"), {
            template
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("459")) {
          {}
        } else {
          stryCov_9fa48("459");
          handleErrorResponse(res, error, req.lang);
        }
      }
    }
  }

  /**
   * Create or update a certificate template with images
   * Handles both creation and update in a single method - optimized version
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async saveTemplateWithImages(req, res) {
    if (stryMutAct_9fa48("460")) {
      {}
    } else {
      stryCov_9fa48("460");
      try {
        if (stryMutAct_9fa48("461")) {
          {}
        } else {
          stryCov_9fa48("461");
          // Get template data from templateData field (JSON stringify)
          let templateData;
          try {
            if (stryMutAct_9fa48("462")) {
              {}
            } else {
              stryCov_9fa48("462");
              templateData = JSON.parse(stryMutAct_9fa48("465") ? req.body.templateData && "{}" : stryMutAct_9fa48("464") ? false : stryMutAct_9fa48("463") ? true : (stryCov_9fa48("463", "464", "465"), req.body.templateData || "{}"));
            }
          } catch (error) {
            if (stryMutAct_9fa48("467")) {
              {}
            } else {
              stryCov_9fa48("467");
              return res.status(400).json(stryMutAct_9fa48("468") ? {} : (stryCov_9fa48("468"), {
                success: stryMutAct_9fa48("469") ? true : (stryCov_9fa48("469"), false),
                message: "Invalid template data format"
              }));
            }
          }

          // Initialize template structure once
          if (stryMutAct_9fa48("473") ? false : stryMutAct_9fa48("472") ? true : stryMutAct_9fa48("471") ? templateData.logos : (stryCov_9fa48("471", "472", "473"), !templateData.logos)) templateData.logos = {};
          if (stryMutAct_9fa48("476") ? false : stryMutAct_9fa48("475") ? true : stryMutAct_9fa48("474") ? templateData.technicalReferent : (stryCov_9fa48("474", "475", "476"), !templateData.technicalReferent)) templateData.technicalReferent = {};
          if (stryMutAct_9fa48("479") ? false : stryMutAct_9fa48("478") ? true : stryMutAct_9fa48("477") ? templateData.coordinator : (stryCov_9fa48("477", "478", "479"), !templateData.coordinator)) templateData.coordinator = {};

          // Process uploaded files in a single pass
          if (stryMutAct_9fa48("481") ? false : stryMutAct_9fa48("480") ? true : (stryCov_9fa48("480", "481"), req.files)) {
            if (stryMutAct_9fa48("482")) {
              {}
            } else {
              stryCov_9fa48("482");
              const fileMapping = stryMutAct_9fa48("483") ? {} : (stryCov_9fa48("483"), {
                mainLogo: stryMutAct_9fa48("484") ? {} : (stryCov_9fa48("484"), {
                  target: templateData.logos,
                  key: "main"
                }),
                partnerLogo: stryMutAct_9fa48("486") ? {} : (stryCov_9fa48("486"), {
                  target: templateData.logos,
                  key: "partner"
                }),
                technicalReferentSignature: stryMutAct_9fa48("488") ? {} : (stryCov_9fa48("488"), {
                  target: templateData.technicalReferent,
                  key: "signature"
                }),
                coordinatorSignature: stryMutAct_9fa48("490") ? {} : (stryCov_9fa48("490"), {
                  target: templateData.coordinator,
                  key: "signature"
                })
              });

              // Process all files in one loop
              Object.entries(req.files).forEach(([fieldName, files]) => {
                if (stryMutAct_9fa48("492")) {
                  {}
                } else {
                  stryCov_9fa48("492");
                  if (stryMutAct_9fa48("495") ? files && files[0] || fileMapping[fieldName] : stryMutAct_9fa48("494") ? false : stryMutAct_9fa48("493") ? true : (stryCov_9fa48("493", "494", "495"), (stryMutAct_9fa48("497") ? files || files[0] : stryMutAct_9fa48("496") ? true : (stryCov_9fa48("496", "497"), files && files[0])) && fileMapping[fieldName])) {
                    if (stryMutAct_9fa48("498")) {
                      {}
                    } else {
                      stryCov_9fa48("498");
                      const {
                        target,
                        key
                      } = fileMapping[fieldName];
                      target[key] = processFile(files[0]);
                    }
                  }
                }
              });
            }
          }
          let result;
          const templateId = req.params.id;

          // Create or update based on ID presence
          if (stryMutAct_9fa48("500") ? false : stryMutAct_9fa48("499") ? true : (stryCov_9fa48("499", "500"), templateId)) {
            if (stryMutAct_9fa48("501")) {
              {}
            } else {
              stryCov_9fa48("501");
              // Update existing template
              result = await certificateTemplateService.updateTemplate(templateId, templateData);
              return res.status(200).json(stryMutAct_9fa48("502") ? {} : (stryCov_9fa48("502"), {
                success: stryMutAct_9fa48("503") ? false : (stryCov_9fa48("503"), true),
                message: "Template updated successfully",
                template: result
              }));
            }
          } else {
            if (stryMutAct_9fa48("505")) {
              {}
            } else {
              stryCov_9fa48("505");
              // Create new template
              result = await certificateTemplateService.createTemplate(templateData);
              return res.status(201).json(stryMutAct_9fa48("506") ? {} : (stryCov_9fa48("506"), {
                success: stryMutAct_9fa48("507") ? false : (stryCov_9fa48("507"), true),
                message: "Template created successfully",
                template: result
              }));
            }
          }
        }
      } catch (error) {
        if (stryMutAct_9fa48("509")) {
          {}
        } else {
          stryCov_9fa48("509");
          logger.error(`Error while saving template: ${error.message}`);
          handleErrorResponse(res, error, req.lang);
        }
      }
    }
  }

  /**
   * Delete a certificate template
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deleteTemplate(req, res) {
    if (stryMutAct_9fa48("511")) {
      {}
    } else {
      stryCov_9fa48("511");
      try {
        if (stryMutAct_9fa48("512")) {
          {}
        } else {
          stryCov_9fa48("512");
          const {
            id
          } = req.params;
          const result = await certificateTemplateService.deleteTemplate(id);
          return res.status(200).json(stryMutAct_9fa48("513") ? {} : (stryCov_9fa48("513"), {
            success: stryMutAct_9fa48("514") ? false : (stryCov_9fa48("514"), true),
            message: "Template deleted successfully"
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("516")) {
          {}
        } else {
          stryCov_9fa48("516");
          handleErrorResponse(res, error, req.lang);
        }
      }
    }
  }

  /**
   * Get template for a specific context
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getTemplateForContext(req, res) {
    if (stryMutAct_9fa48("517")) {
      {}
    } else {
      stryCov_9fa48("517");
      try {
        if (stryMutAct_9fa48("518")) {
          {}
        } else {
          stryCov_9fa48("518");
          const {
            institutionId,
            programId
          } = req.body;
          const template = await certificateTemplateService.getTemplateForContext(stryMutAct_9fa48("519") ? {} : (stryCov_9fa48("519"), {
            institutionId,
            programId
          }));
          return res.status(200).json(stryMutAct_9fa48("520") ? {} : (stryCov_9fa48("520"), {
            template
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("521")) {
          {}
        } else {
          stryCov_9fa48("521");
          handleErrorResponse(res, error, req.lang);
        }
      }
    }
  }

  /**
   * Get a list of available images by type
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getImagesByType(req, res) {
    if (stryMutAct_9fa48("522")) {
      {}
    } else {
      stryCov_9fa48("522");
      try {
        if (stryMutAct_9fa48("523")) {
          {}
        } else {
          stryCov_9fa48("523");
          const {
            type
          } = req.params;

          // Validate type parameter
          const validTypes = stryMutAct_9fa48("524") ? [] : (stryCov_9fa48("524"), ["logo", "signature", "partner"]);
          if (stryMutAct_9fa48("530") ? false : stryMutAct_9fa48("529") ? true : stryMutAct_9fa48("528") ? validTypes.includes(type) : (stryCov_9fa48("528", "529", "530"), !validTypes.includes(type))) {
            if (stryMutAct_9fa48("531")) {
              {}
            } else {
              stryCov_9fa48("531");
              return res.status(400).json(stryMutAct_9fa48("532") ? {} : (stryCov_9fa48("532"), {
                success: stryMutAct_9fa48("533") ? true : (stryCov_9fa48("533"), false),
                message: `Invalid type. Must be one of: ${validTypes.join(", ")}`
              }));
            }
          }
          let dirPath;

          // Set directory based on type
          switch (type) {
            case "logo":
              if (stryMutAct_9fa48("536")) {} else {
                stryCov_9fa48("536");
                dirPath = "./public/logos/";
                break;
              }
            case "signature":
              if (stryMutAct_9fa48("539")) {} else {
                stryCov_9fa48("539");
                dirPath = "./public/signatures/";
                break;
              }
            case "partner":
              if (stryMutAct_9fa48("542")) {} else {
                stryCov_9fa48("542");
                dirPath = "./public/partners/";
                break;
              }
            default:
              if (stryMutAct_9fa48("545")) {} else {
                stryCov_9fa48("545");
                dirPath = "./public/uploads/";
              }
          }

          // Check if directory exists
          if (stryMutAct_9fa48("549") ? false : stryMutAct_9fa48("548") ? true : stryMutAct_9fa48("547") ? fs.existsSync(dirPath) : (stryCov_9fa48("547", "548", "549"), !fs.existsSync(dirPath))) {
            if (stryMutAct_9fa48("550")) {
              {}
            } else {
              stryCov_9fa48("550");
              return res.status(200).json(stryMutAct_9fa48("551") ? {} : (stryCov_9fa48("551"), {
                success: stryMutAct_9fa48("552") ? false : (stryCov_9fa48("552"), true),
                images: stryMutAct_9fa48("553") ? ["Stryker was here"] : (stryCov_9fa48("553"), [])
              }));
            }
          }

          // Read directory files
          const files = fs.readdirSync(dirPath);

          // Filter to keep only images
          const images = stryMutAct_9fa48("554") ? files.map(file => {
            const relativePath = `${dirPath.replace("./public", "")}${file}`;
            return {
              name: file,
              path: `.${relativePath}`,
              // Absolute path
              publicPath: relativePath // Relative path for display
            };
          }) : (stryCov_9fa48("554"), files.filter(file => {
            if (stryMutAct_9fa48("555")) {
              {}
            } else {
              stryCov_9fa48("555");
              const extension = stryMutAct_9fa48("556") ? path.extname(file).toUpperCase() : (stryCov_9fa48("556"), path.extname(file).toLowerCase());
              return (stryMutAct_9fa48("557") ? [] : (stryCov_9fa48("557"), [".jpg", ".jpeg", ".png", ".gif", ".svg", ".webp"])).includes(extension);
            }
          }).map(file => {
            if (stryMutAct_9fa48("564")) {
              {}
            } else {
              stryCov_9fa48("564");
              const relativePath = `${dirPath.replace("./public", "")}${file}`;
              return stryMutAct_9fa48("568") ? {} : (stryCov_9fa48("568"), {
                name: file,
                path: `.${relativePath}`,
                // Absolute path
                publicPath: relativePath // Relative path for display
              });
            }
          }));
          return res.status(200).json(stryMutAct_9fa48("570") ? {} : (stryCov_9fa48("570"), {
            success: stryMutAct_9fa48("571") ? false : (stryCov_9fa48("571"), true),
            images
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("572")) {
          {}
        } else {
          stryCov_9fa48("572");
          logger.error(`Error while retrieving images: ${error.message}`);
          handleErrorResponse(res, error, req.lang);
        }
      }
    }
  }
}
module.exports = stryMutAct_9fa48("574") ? {} : (stryCov_9fa48("574"), {
  certificateTemplateController: new CertificateTemplateController()
});