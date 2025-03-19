const CertificateTemplateRepository = require("../repositories/CertificateTemplateRepository");
const logger = require("../logger");
const ValidationError = require("../exceptions/ValidationError");
const cache = require("../common/cache");

// Cache key prefixes for better organization
const CACHE_KEYS = {
  TEMPLATE_CONTEXT: "template_context_",
  TEMPLATE_ID: "template_id_",
};

// Cache TTL (5 minutes)
const CACHE_TTL = 5 * 60 * 1000;

/**
 * Service for certificate template management with performance optimizations
 */
class CertificateTemplateService {
  constructor() {
    this.repository = new CertificateTemplateRepository();
  }

  /**
   * Get template by ID
   * @param {String} id
   * @returns {Promise<Object>}
   */
  async getTemplateById(id) {
    try {
      const cacheKey = `${CACHE_KEYS.TEMPLATE_ID}${id}`;

      // Try to get from cache first
      const cachedTemplate = cache.getCache(cacheKey);
      if (cachedTemplate) {
        return cachedTemplate;
      }

      // If not in cache, get from repository
      const template = await this.repository.getTemplateById(id);

      // Save to cache if found
      if (template) {
        cache.setCache(cacheKey, template);
      }

      return template;
    } catch (error) {
      logger.error(`Error in getTemplateById: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get template for a specific context
   * @param {Object} options
   * @returns {Promise<Object>}
   */
  async getTemplateForContext(options) {
    try {
      // If not in cache, get from repository
      const template = await this.repository.getTemplateForContext(options);

      return template;
    } catch (error) {
      logger.error(`Error in getTemplateForContext: ${error.message}`);
      throw error;
    }
  }

  /**
   * Create new template with optimized validation
   * @param {Object} templateData
   * @returns {Promise<Object>}
   */
  async createTemplate(templateData) {
    try {
      // Basic validation in one check
      this._validateTemplateData(templateData);

      // Handle default template logic efficiently
      if (templateData.isDefault) {
        await this._handleDefaultTemplateStatus();
      }

      const result = await this.repository.createTemplate(templateData);

      // Clear relevant cache entries after modification
      this._clearCacheForContext({
        institutionId: templateData.institutionId,
        programId: templateData.programId,
      });

      return result;
    } catch (error) {
      logger.error(`Error in createTemplate: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update template with optimized validation
   * @param {String} id
   * @param {Object} templateData
   * @returns {Promise<Object>}
   */
  async updateTemplate(id, templateData) {
    try {
      // Get existing template to determine if cache needs clearing for different contexts
      const existingTemplate = await this.repository.getTemplateById(id);
      if (!existingTemplate) {
        throw new ValidationError("Template not found");
      }

      // Basic validation in one check
      this._validateTemplateData(templateData);

      // Handle default template logic efficiently
      if (templateData.isDefault) {
        await this._handleDefaultTemplateStatus(id);
      }

      const result = await this.repository.updateTemplate(id, templateData);

      // Clear template ID cache
      cache.deleteCache(`${CACHE_KEYS.TEMPLATE_ID}${id}`);

      // Clear cache for both old and new contexts
      this._clearCacheForContext({
        institutionId: existingTemplate.institutionId,
        programId: existingTemplate.programId,
      });

      if (
        templateData.institutionId !== existingTemplate.institutionId ||
        templateData.programId !== existingTemplate.programId
      ) {
        this._clearCacheForContext({
          institutionId: templateData.institutionId,
          programId: templateData.programId,
        });
      }

      return result;
    } catch (error) {
      logger.error(`Error in updateTemplate: ${error.message}`);
      throw error;
    }
  }

  /**
   * Delete template with cache management
   * @param {String} id
   * @returns {Promise<Boolean>}
   */
  async deleteTemplate(id) {
    try {
      // Get template before deletion to clear the correct cache entries
      const template = await this.repository.getTemplateById(id);
      if (!template) {
        throw new ValidationError("Template not found");
      }

      const result = await this.repository.deleteTemplate(id);

      // Clear template ID cache
      cache.deleteCache(`${CACHE_KEYS.TEMPLATE_ID}${id}`);

      // Clear cache for the deleted template's context
      this._clearCacheForContext({
        institutionId: template.institutionId,
        programId: template.programId,
      });

      return result;
    } catch (error) {
      logger.error(`Error in deleteTemplate: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get all templates with efficient query
   * @returns {Promise<Array>}
   */
  async getAllTemplates() {
    try {
      const cacheKey = "all_templates";

      // Try to get from cache first
      const cachedTemplates = cache.getCache(cacheKey);
      if (cachedTemplates) {
        return cachedTemplates;
      }

      // If not in cache, get from repository
      const templates = await this.repository.getAllTemplates();

      // Save to cache if found
      if (templates) {
        cache.setCache(cacheKey, templates);
      }

      return templates;
    } catch (error) {
      logger.error(`Error in getAllTemplates: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get template data for certificate generation
   * @param {Object} options - Context options
   * @param {String} isoCode - Language code
   * @returns {Promise<Object>}
   */
  async getTemplateDataForCertificate(options, isoCode = "en") {
    try {
      const template = await this.getTemplateForContext(options);
      return this.repository.prepareTemplateData(template, isoCode);
    } catch (error) {
      logger.error(`Error in getTemplateDataForCertificate: ${error.message}`);
      throw error;
    }
  }

  /**
   * Validate template data structure efficiently
   * @param {Object} data
   * @private
   */
  _validateTemplateData(data) {
    // Required fields check in one pass
    const requiredFields = ["name"];
    const missingFields = requiredFields.filter((field) => !data[field]);

    if (missingFields.length > 0) {
      throw new ValidationError(
        `Missing required fields: ${missingFields.join(", ")}`
      );
    }
  }

  /**
   * Handle setting the default template status
   * @param {String} excludeId - ID to exclude from update operation
   * @private
   */
  async _handleDefaultTemplateStatus(excludeId = null) {
    try {
      await this.repository.resetDefaultTemplateStatus(excludeId);

      // Clear all template context caches as default status has changed
      this._clearAllContextCaches();
    } catch (error) {
      logger.error(`Error in _handleDefaultTemplateStatus: ${error.message}`);
      throw error;
    }
  }

  /**
   * Generate a cache key for context
   * @param {Object} options
   * @returns {String}
   * @private
   */
  _generateContextCacheKey(options) {
    const { institutionId, programId } = options;
    return `${CACHE_KEYS.TEMPLATE_CONTEXT}${institutionId || "none"}_${
      programId || "none"
    }`;
  }

  /**
   * Clear cache entries for a given context
   * @param {Object} options
   * @private
   */
  _clearCacheForContext(options) {
    const cacheKey = this._generateContextCacheKey(options);
    cache.deleteCache(cacheKey);

    // Also clear the 'default' context which might be affected
    cache.deleteCache(this._generateContextCacheKey({}));
  }

  /**
   * Clear all context-related cache entries
   * @private
   */
  _clearAllContextCaches() {
    // This is a simplified version - ideally we would have a way to clear
    // all caches with a specific prefix, but we'll clear the main ones
    cache.deleteCache(this._generateContextCacheKey({}));
    cache.deleteCache("all_templates");
  }
}

module.exports = new CertificateTemplateService();
