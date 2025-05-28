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
const CertificateTemplateRepository = require("../repositories/CertificateTemplateRepository");
const logger = require("../logger");
const ValidationError = require("../exceptions/ValidationError");
const cache = require("../common/cache");

// Cache key prefixes for better organization
const CACHE_KEYS = stryMutAct_9fa48("6055") ? {} : (stryCov_9fa48("6055"), {
  TEMPLATE_CONTEXT: "template_context_",
  TEMPLATE_ID: "template_id_"
});

// Cache TTL (5 minutes)
const CACHE_TTL = stryMutAct_9fa48("6058") ? 5 * 60 / 1000 : (stryCov_9fa48("6058"), (stryMutAct_9fa48("6059") ? 5 / 60 : (stryCov_9fa48("6059"), 5 * 60)) * 1000);

/**
 * Service for certificate template management with performance optimizations
 */
class CertificateTemplateService {
  constructor() {
    if (stryMutAct_9fa48("6060")) {
      {}
    } else {
      stryCov_9fa48("6060");
      this.repository = new CertificateTemplateRepository();
    }
  }

  /**
   * Get template by ID
   * @param {String} id
   * @returns {Promise<Object>}
   */
  async getTemplateById(id) {
    if (stryMutAct_9fa48("6061")) {
      {}
    } else {
      stryCov_9fa48("6061");
      try {
        if (stryMutAct_9fa48("6062")) {
          {}
        } else {
          stryCov_9fa48("6062");
          const cacheKey = `${CACHE_KEYS.TEMPLATE_ID}${id}`;

          // Try to get from cache first
          const cachedTemplate = cache.getCache(cacheKey);
          if (stryMutAct_9fa48("6065") ? false : stryMutAct_9fa48("6064") ? true : (stryCov_9fa48("6064", "6065"), cachedTemplate)) {
            if (stryMutAct_9fa48("6066")) {
              {}
            } else {
              stryCov_9fa48("6066");
              return cachedTemplate;
            }
          }

          // If not in cache, get from repository
          const template = await this.repository.getTemplateById(id);

          // Save to cache if found
          if (stryMutAct_9fa48("6068") ? false : stryMutAct_9fa48("6067") ? true : (stryCov_9fa48("6067", "6068"), template)) {
            if (stryMutAct_9fa48("6069")) {
              {}
            } else {
              stryCov_9fa48("6069");
              cache.setCache(cacheKey, template);
            }
          }
          return template;
        }
      } catch (error) {
        if (stryMutAct_9fa48("6070")) {
          {}
        } else {
          stryCov_9fa48("6070");
          logger.error(`Error in getTemplateById: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get template for a specific context
   * @param {Object} options
   * @returns {Promise<Object>}
   */
  async getTemplateForContext(options) {
    if (stryMutAct_9fa48("6072")) {
      {}
    } else {
      stryCov_9fa48("6072");
      try {
        if (stryMutAct_9fa48("6073")) {
          {}
        } else {
          stryCov_9fa48("6073");
          // If not in cache, get from repository
          const template = await this.repository.getTemplateForContext(options);
          return template;
        }
      } catch (error) {
        if (stryMutAct_9fa48("6074")) {
          {}
        } else {
          stryCov_9fa48("6074");
          logger.error(`Error in getTemplateForContext: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Create new template with optimized validation
   * @param {Object} templateData
   * @returns {Promise<Object>}
   */
  async createTemplate(templateData) {
    if (stryMutAct_9fa48("6076")) {
      {}
    } else {
      stryCov_9fa48("6076");
      try {
        if (stryMutAct_9fa48("6077")) {
          {}
        } else {
          stryCov_9fa48("6077");
          // Basic validation in one check
          this._validateTemplateData(templateData);

          // Handle default template logic efficiently
          if (stryMutAct_9fa48("6079") ? false : stryMutAct_9fa48("6078") ? true : (stryCov_9fa48("6078", "6079"), templateData.isDefault)) {
            if (stryMutAct_9fa48("6080")) {
              {}
            } else {
              stryCov_9fa48("6080");
              await this._handleDefaultTemplateStatus();
            }
          }
          const result = await this.repository.createTemplate(templateData);

          // Clear relevant cache entries after modification
          this._clearCacheForContext(stryMutAct_9fa48("6081") ? {} : (stryCov_9fa48("6081"), {
            institutionId: templateData.institutionId,
            programId: templateData.programId
          }));
          return result;
        }
      } catch (error) {
        if (stryMutAct_9fa48("6082")) {
          {}
        } else {
          stryCov_9fa48("6082");
          logger.error(`Error in createTemplate: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Update template with optimized validation
   * @param {String} id
   * @param {Object} templateData
   * @returns {Promise<Object>}
   */
  async updateTemplate(id, templateData) {
    if (stryMutAct_9fa48("6084")) {
      {}
    } else {
      stryCov_9fa48("6084");
      try {
        if (stryMutAct_9fa48("6085")) {
          {}
        } else {
          stryCov_9fa48("6085");
          // Get existing template to determine if cache needs clearing for different contexts
          const existingTemplate = await this.repository.getTemplateById(id);
          if (stryMutAct_9fa48("6088") ? false : stryMutAct_9fa48("6087") ? true : stryMutAct_9fa48("6086") ? existingTemplate : (stryCov_9fa48("6086", "6087", "6088"), !existingTemplate)) {
            if (stryMutAct_9fa48("6089")) {
              {}
            } else {
              stryCov_9fa48("6089");
              throw new ValidationError("Template not found");
            }
          }

          // Basic validation in one check
          this._validateTemplateData(templateData);

          // Handle default template logic efficiently
          if (stryMutAct_9fa48("6092") ? false : stryMutAct_9fa48("6091") ? true : (stryCov_9fa48("6091", "6092"), templateData.isDefault)) {
            if (stryMutAct_9fa48("6093")) {
              {}
            } else {
              stryCov_9fa48("6093");
              await this._handleDefaultTemplateStatus(id);
            }
          }
          const result = await this.repository.updateTemplate(id, templateData);

          // Clear template ID cache
          cache.deleteCache(`${CACHE_KEYS.TEMPLATE_ID}${id}`);

          // Clear cache for both old and new contexts
          this._clearCacheForContext(stryMutAct_9fa48("6095") ? {} : (stryCov_9fa48("6095"), {
            institutionId: existingTemplate.institutionId,
            programId: existingTemplate.programId
          }));
          if (stryMutAct_9fa48("6098") ? templateData.institutionId !== existingTemplate.institutionId && templateData.programId !== existingTemplate.programId : stryMutAct_9fa48("6097") ? false : stryMutAct_9fa48("6096") ? true : (stryCov_9fa48("6096", "6097", "6098"), (stryMutAct_9fa48("6100") ? templateData.institutionId === existingTemplate.institutionId : stryMutAct_9fa48("6099") ? false : (stryCov_9fa48("6099", "6100"), templateData.institutionId !== existingTemplate.institutionId)) || (stryMutAct_9fa48("6102") ? templateData.programId === existingTemplate.programId : stryMutAct_9fa48("6101") ? false : (stryCov_9fa48("6101", "6102"), templateData.programId !== existingTemplate.programId)))) {
            if (stryMutAct_9fa48("6103")) {
              {}
            } else {
              stryCov_9fa48("6103");
              this._clearCacheForContext(stryMutAct_9fa48("6104") ? {} : (stryCov_9fa48("6104"), {
                institutionId: templateData.institutionId,
                programId: templateData.programId
              }));
            }
          }
          return result;
        }
      } catch (error) {
        if (stryMutAct_9fa48("6105")) {
          {}
        } else {
          stryCov_9fa48("6105");
          logger.error(`Error in updateTemplate: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Delete template with cache management
   * @param {String} id
   * @returns {Promise<Boolean>}
   */
  async deleteTemplate(id) {
    if (stryMutAct_9fa48("6107")) {
      {}
    } else {
      stryCov_9fa48("6107");
      try {
        if (stryMutAct_9fa48("6108")) {
          {}
        } else {
          stryCov_9fa48("6108");
          // Get template before deletion to clear the correct cache entries
          const template = await this.repository.getTemplateById(id);
          if (stryMutAct_9fa48("6111") ? false : stryMutAct_9fa48("6110") ? true : stryMutAct_9fa48("6109") ? template : (stryCov_9fa48("6109", "6110", "6111"), !template)) {
            if (stryMutAct_9fa48("6112")) {
              {}
            } else {
              stryCov_9fa48("6112");
              throw new ValidationError("Template not found");
            }
          }
          const result = await this.repository.deleteTemplate(id);

          // Clear template ID cache
          cache.deleteCache(`${CACHE_KEYS.TEMPLATE_ID}${id}`);

          // Clear cache for the deleted template's context
          this._clearCacheForContext(stryMutAct_9fa48("6115") ? {} : (stryCov_9fa48("6115"), {
            institutionId: template.institutionId,
            programId: template.programId
          }));
          return result;
        }
      } catch (error) {
        if (stryMutAct_9fa48("6116")) {
          {}
        } else {
          stryCov_9fa48("6116");
          logger.error(`Error in deleteTemplate: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get all templates with efficient query
   * @returns {Promise<Array>}
   */
  async getAllTemplates() {
    if (stryMutAct_9fa48("6118")) {
      {}
    } else {
      stryCov_9fa48("6118");
      try {
        if (stryMutAct_9fa48("6119")) {
          {}
        } else {
          stryCov_9fa48("6119");
          const cacheKey = "all_templates";

          // Try to get from cache first
          const cachedTemplates = cache.getCache(cacheKey);
          if (stryMutAct_9fa48("6122") ? false : stryMutAct_9fa48("6121") ? true : (stryCov_9fa48("6121", "6122"), cachedTemplates)) {
            if (stryMutAct_9fa48("6123")) {
              {}
            } else {
              stryCov_9fa48("6123");
              return cachedTemplates;
            }
          }

          // If not in cache, get from repository
          const templates = await this.repository.getAllTemplates();

          // Save to cache if found
          if (stryMutAct_9fa48("6125") ? false : stryMutAct_9fa48("6124") ? true : (stryCov_9fa48("6124", "6125"), templates)) {
            if (stryMutAct_9fa48("6126")) {
              {}
            } else {
              stryCov_9fa48("6126");
              cache.setCache(cacheKey, templates);
            }
          }
          return templates;
        }
      } catch (error) {
        if (stryMutAct_9fa48("6127")) {
          {}
        } else {
          stryCov_9fa48("6127");
          logger.error(`Error in getAllTemplates: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get template data for certificate generation
   * @param {Object} options - Context options
   * @param {String} isoCode - Language code
   * @returns {Promise<Object>}
   */
  async getTemplateDataForCertificate(options, isoCode = "en") {
    if (stryMutAct_9fa48("6130")) {
      {}
    } else {
      stryCov_9fa48("6130");
      try {
        if (stryMutAct_9fa48("6131")) {
          {}
        } else {
          stryCov_9fa48("6131");
          const template = await this.getTemplateForContext(options);
          return this.repository.prepareTemplateData(template, isoCode);
        }
      } catch (error) {
        if (stryMutAct_9fa48("6132")) {
          {}
        } else {
          stryCov_9fa48("6132");
          logger.error(`Error in getTemplateDataForCertificate: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Validate template data structure efficiently
   * @param {Object} data
   * @private
   */
  _validateTemplateData(data) {
    if (stryMutAct_9fa48("6134")) {
      {}
    } else {
      stryCov_9fa48("6134");
      // Required fields check in one pass
      const requiredFields = stryMutAct_9fa48("6135") ? [] : (stryCov_9fa48("6135"), ["name"]);
      const missingFields = stryMutAct_9fa48("6137") ? requiredFields : (stryCov_9fa48("6137"), requiredFields.filter(stryMutAct_9fa48("6138") ? () => undefined : (stryCov_9fa48("6138"), field => stryMutAct_9fa48("6139") ? data[field] : (stryCov_9fa48("6139"), !data[field]))));
      if (stryMutAct_9fa48("6143") ? missingFields.length <= 0 : stryMutAct_9fa48("6142") ? missingFields.length >= 0 : stryMutAct_9fa48("6141") ? false : stryMutAct_9fa48("6140") ? true : (stryCov_9fa48("6140", "6141", "6142", "6143"), missingFields.length > 0)) {
        if (stryMutAct_9fa48("6144")) {
          {}
        } else {
          stryCov_9fa48("6144");
          throw new ValidationError(`Missing required fields: ${missingFields.join(", ")}`);
        }
      }
    }
  }

  /**
   * Handle setting the default template status
   * @param {String} excludeId - ID to exclude from update operation
   * @private
   */
  async _handleDefaultTemplateStatus(excludeId = null) {
    if (stryMutAct_9fa48("6147")) {
      {}
    } else {
      stryCov_9fa48("6147");
      try {
        if (stryMutAct_9fa48("6148")) {
          {}
        } else {
          stryCov_9fa48("6148");
          await this.repository.resetDefaultTemplateStatus(excludeId);

          // Clear all template context caches as default status has changed
          this._clearAllContextCaches();
        }
      } catch (error) {
        if (stryMutAct_9fa48("6149")) {
          {}
        } else {
          stryCov_9fa48("6149");
          logger.error(`Error in _handleDefaultTemplateStatus: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Generate a cache key for context
   * @param {Object} options
   * @returns {String}
   * @private
   */
  _generateContextCacheKey(options) {
    if (stryMutAct_9fa48("6151")) {
      {}
    } else {
      stryCov_9fa48("6151");
      const {
        institutionId,
        programId
      } = options;
      return `${CACHE_KEYS.TEMPLATE_CONTEXT}${stryMutAct_9fa48("6155") ? institutionId && "none" : stryMutAct_9fa48("6154") ? false : stryMutAct_9fa48("6153") ? true : (stryCov_9fa48("6153", "6154", "6155"), institutionId || "none")}_${stryMutAct_9fa48("6159") ? programId && "none" : stryMutAct_9fa48("6158") ? false : stryMutAct_9fa48("6157") ? true : (stryCov_9fa48("6157", "6158", "6159"), programId || "none")}`;
    }
  }

  /**
   * Clear cache entries for a given context
   * @param {Object} options
   * @private
   */
  _clearCacheForContext(options) {
    if (stryMutAct_9fa48("6161")) {
      {}
    } else {
      stryCov_9fa48("6161");
      const cacheKey = this._generateContextCacheKey(options);
      cache.deleteCache(cacheKey);

      // Also clear the 'default' context which might be affected
      cache.deleteCache(this._generateContextCacheKey({}));
    }
  }

  /**
   * Clear all context-related cache entries
   * @private
   */
  _clearAllContextCaches() {
    if (stryMutAct_9fa48("6162")) {
      {}
    } else {
      stryCov_9fa48("6162");
      // This is a simplified version - ideally we would have a way to clear
      // all caches with a specific prefix, but we'll clear the main ones
      cache.deleteCache(this._generateContextCacheKey({}));
      cache.deleteCache("all_templates");
    }
  }
}
module.exports = new CertificateTemplateService();