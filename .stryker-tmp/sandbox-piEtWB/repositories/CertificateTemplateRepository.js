// @ts-nocheck
const CertificateTemplate = require("../models/CertificateTemplate");
const fs = require("fs");
const path = require("path");
const logger = require("../logger");
const ValidationError = require("../exceptions/ValidationError");
const cache = require("../common/cache");

// Cache key prefixes for better organization
const CACHE_KEYS = {
  FILE_CONTENT: "file_content_",
  IMAGE_BASE64: "image_base64_",
};

// Cache TTL for files (15 minutes)
const FILE_CACHE_TTL = 15 * 60 * 1000;

/**
 * Repository for certificate template operations with performance optimizations
 */
class CertificateTemplateRepository {
  /**
   * Get template by ID with optimized query
   * @param {String} id
   * @returns {Promise<Object>}
   */
  async getTemplateById(id) {
    try {
      return await CertificateTemplate.findById(id).lean();
    } catch (error) {
      logger.error(`Error fetching template by ID: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get template for context with optimized query flow
   * @param {Object} options
   * @returns {Promise<Object>}
   */
  async getTemplateForContext(options = {}) {
    try {
      const { programId } = options;
      let template;

      // Build query criteria for optimized database search
      let queries = [];

      if (programId) {
        queries.push({ programId });
      }

      // Add default template query
      queries.push({ isDefault: true });

      // Execute queries in sequence - first match wins
      for (const query of queries) {
        template = await CertificateTemplate.findOne(query).lean();
        if (template) return template;
      }

      // If no template found, create default
      if (!template) {
        await CertificateTemplate.createDefaultIfNoneExists();
        template = await CertificateTemplate.findOne({
          isDefault: true,
        }).lean();
      }

      return template;
    } catch (error) {
      logger.error(
        `Error fetching certificate template for context: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Create a new template with validation
   * @param {Object} templateData
   * @returns {Promise<Object>}
   */
  async createTemplate(templateData) {
    try {
      // Handle default template status
      if (templateData.isDefault) {
        await this.resetDefaultTemplateStatus();
      }

      // Create template
      const template = new CertificateTemplate(templateData);
      return await template.save();
    } catch (error) {
      logger.error(`Error creating certificate template: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update template by ID with optimized operation
   * @param {String} id
   * @param {Object} templateData
   * @returns {Promise<Object>}
   */
  async updateTemplate(id, templateData) {
    try {
      // Handle default template status
      if (templateData.isDefault) {
        await this.resetDefaultTemplateStatus(id);
      }

      // Update with single operation
      return await CertificateTemplate.findByIdAndUpdate(
        id,
        { $set: templateData },
        { new: true, runValidators: true }
      ).lean();
    } catch (error) {
      logger.error(`Error updating certificate template: ${error.message}`);
      throw error;
    }
  }

  /**
   * Delete template with validation
   * @param {String} id
   * @returns {Promise<Boolean>}
   */
  async deleteTemplate(id) {
    try {
      const template = await CertificateTemplate.findById(id);

      if (!template) {
        throw new ValidationError(`Template not found with ID: ${id}`);
      }

      // Don't allow deleting the default template
      if (template.isDefault) {
        throw new ValidationError("Cannot delete default template");
      }

      await CertificateTemplate.findByIdAndDelete(id);
      return true;
    } catch (error) {
      logger.error(`Error deleting certificate template: ${error.message}`);
      throw error;
    }
  }

  /**
   * Reset default status in one operation
   * @param {String} excludeId - Optional ID to exclude
   * @returns {Promise<void>}
   */
  async resetDefaultTemplateStatus(excludeId = null) {
    try {
      const query = excludeId
        ? { isDefault: true, _id: { $ne: excludeId } }
        : { isDefault: true };

      await CertificateTemplate.updateMany(query, {
        $set: { isDefault: false },
      });
    } catch (error) {
      logger.error(`Error resetting default template status: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get all templates with projection optimization
   * @returns {Promise<Array>}
   */
  async getAllTemplates() {
    try {
      // Use projection to get only necessary fields
      return await CertificateTemplate.find(
        {},
        {
          name: 1,
          isDefault: 1,
          createdAt: 1,
          updatedAt: 1,
          institutionId: 1,
          programId: 1,
        }
      ).lean();
    } catch (error) {
      logger.error(
        `Error fetching all certificate templates: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Read file content with caching to avoid disk I/O
   * @param {String} filePath
   * @returns {Promise<String>}
   */
  async readFileWithCache(filePath) {
    // Check if path is valid
    if (!filePath || typeof filePath !== "string") {
      logger.warn("Chemin invalide ou non fourni");
      return null;
    }

    // Correction spécifique pour les chemins commençant par .public/
    if (filePath.startsWith(".public/")) {
      // Remplacer .public/ par ./public/
      filePath = filePath.replace(/^\.public\//, "./public/");
      logger.info(`Chemin corrigé de .public/ à ./public/: ${filePath}`);
    }

    // Generate cache key from file path
    const cacheKey = `${CACHE_KEYS.FILE_CONTENT}${filePath}`;

    // Check cache first
    const cachedContent = cache.getCache(cacheKey);
    if (cachedContent) {
      logger.info(`Utilisation du contenu en cache pour: ${filePath}`);
      return cachedContent;
    }

    logger.info(`Tentative de lecture du fichier: ${filePath}`);

    try {
      // Try directly with readFileSync
      try {
        const content = fs.readFileSync(filePath, "base64");
        logger.info(`File successfully read: ${filePath}`);
        cache.setCache(cacheKey, content);
        return content;
      } catch (initialError) {
        logger.warn(
          `Failed to read with initial path: ${filePath}. Error: ${initialError.message}`
        );

        // Try with path without initial point
        if (filePath.startsWith("./")) {
          const pathWithoutDot = filePath.substring(2);
          try {
            logger.info(
              `Attempting with path without initial point: ${pathWithoutDot}`
            );
            const content = fs.readFileSync(pathWithoutDot, "base64");
            logger.info(
              `File successfully read (path without initial point): ${pathWithoutDot}`
            );
            cache.setCache(cacheKey, content);
            return content;
          } catch (error) {
            logger.warn(
              `Failed to read with path without initial point: ${pathWithoutDot}. Error: ${error.message}`
            );
          }
        }

        // Essai avec chemin absolu
        const absolutePath = path.resolve(process.cwd(), filePath);
        try {
          logger.info(`Attempting with absolute path: ${absolutePath}`);
          const content = fs.readFileSync(absolutePath, "base64");
          logger.info(
            `File successfully read (absolute path): ${absolutePath}`
          );
          cache.setCache(cacheKey, content);
          return content;
        } catch (error) {
          logger.warn(
            `Failed to read with absolute path: ${absolutePath}. Error: ${error.message}`
          );
        }

        // Aucune tentative n'a réussi
        logger.error(
          `Unable to read file after multiple attempts: ${filePath}`
        );
        return null;
      }
    } catch (error) {
      logger.error(
        `Critical error while reading file ${filePath}: ${error.message}`
      );
      return null;
    }
  }

  /**
   * Get base64 encoded content for an image with caching
   * @param {String} imagePath
   * @returns {Promise<String>}
   */
  async getImageBase64(imagePath) {
    if (!imagePath) {
      return "";
    }

    // Debug log
    logger.info(`Attempting to load image: ${imagePath}`);

    // Generate cache key for the image
    const cacheKey = `${CACHE_KEYS.IMAGE_BASE64}${imagePath}`;

    // Check cache first
    const cachedContent = cache.getCache(cacheKey);
    if (cachedContent) {
      logger.info(`Image retrieved from cache: ${imagePath}`);
      return cachedContent;
    }

    // Check if path is an absolute path
    const isAbsolutePath =
      imagePath.startsWith("/") || imagePath.includes(":\\");

    // If it's an absolute path, try it directly first
    if (isAbsolutePath) {
      try {
        logger.info(`Attempting to read with absolute path: ${imagePath}`);
        const imageContent = fs.readFileSync(imagePath, "base64");
        logger.info(`Image successfully read with absolute path: ${imagePath}`);
        cache.setCache(cacheKey, imageContent);
        return imageContent;
      } catch (error) {
        logger.error(
          `Failed with absolute path ${imagePath}: ${error.message}`
        );
        // Continue with other attempts
      }
    }

    // If path contains ".public/", try to fix it
    if (imagePath.includes(".public/")) {
      try {
        const fixedPath = imagePath.replace(/\.public\//, "./public/");
        logger.info(`Attempting with fixed path: ${fixedPath}`);
        const imageContent = fs.readFileSync(fixedPath, "base64");
        logger.info(`Image successfully read with fixed path: ${fixedPath}`);
        cache.setCache(cacheKey, imageContent);
        return imageContent;
      } catch (error) {
        logger.error(`Failed with fixed path: ${error.message}`);
      }

      try {
        // Try with absolute path relative to CWD
        const absolutePath =
          process.cwd() + imagePath.replace(/\.public\//, "/public/");
        logger.info(`Attempting with generated absolute path: ${absolutePath}`);
        const imageContent = fs.readFileSync(absolutePath, "base64");
        logger.info(
          `Image successfully read with generated absolute path: ${absolutePath}`
        );
        cache.setCache(cacheKey, imageContent);
        return imageContent;
      } catch (error) {
        logger.error(`Failed with generated absolute path: ${error.message}`);
      }
    }

    // List of alternative paths to try
    const pathsToTry = [
      imagePath, // Original path
      imagePath.replace(/^\.public\//, "./public/"), // Replace .public/ with ./public/
      imagePath.replace(/^\.public\//, "public/"), // Replace .public/ with public/
      imagePath.replace(/^\.\/?public\//, "./public/"), // Normalize different variants
      `${process.cwd()}${
        imagePath.startsWith("/") ? "" : "/"
      }${imagePath.replace(/^\.?\/?public\//, "/public/")}`, // Absolute path
      imagePath.startsWith("./") ? imagePath.substring(2) : imagePath, // Without ./
      imagePath.startsWith("/") ? imagePath.substring(1) : imagePath, // Without /
      imagePath.startsWith("./")
        ? `public/${imagePath.substring(2)}`
        : `public/${imagePath}`, // Add public/
      `./public/${imagePath.replace(/^\.?\/?public\//, "")}`, // Normalize and add ./public/
    ];

    // Add paths with extension variants (.png, .jpg, .PNG, .JPG, etc.)
    if (!imagePath.match(/\.(png|jpg|jpeg|gif|webp|PNG|JPG|JPEG|GIF|WEBP)$/)) {
      for (const ext of [".png", ".jpg", ".PNG", ".JPG"]) {
        pathsToTry.push(`${imagePath}${ext}`);
      }
    }

    // For debugging
    logger.info(`Paths to try for ${imagePath}:`);
    pathsToTry.forEach((path, index) => logger.info(`  ${index + 1}: ${path}`));

    // Try each path until one works
    for (const path of pathsToTry) {
      try {
        logger.info(`Attempting to read with path: ${path}`);
        const imageContent = fs.readFileSync(path, "base64");
        logger.info(`Image successfully read: ${path}`);

        // Cache the result
        cache.setCache(cacheKey, imageContent);
        return imageContent;
      } catch (error) {
        logger.error(`Failed with path ${path}: ${error.message}`);
        // Continue with next path
      }
    }

    // If all attempts failed, but we have a similar image in the system...
    if (
      imagePath.includes("/uploads/") ||
      imagePath.includes(".public/uploads/")
    ) {
      // Try to find similar files
      try {
        const filename = imagePath.split("/").pop();
        const uploadDir = "./public/uploads/";
        if (fs.existsSync(uploadDir)) {
          const files = fs.readdirSync(uploadDir);
          // Look for a file containing the same ID or part of the name
          const idPattern = filename.match(
            /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i
          );
          if (idPattern) {
            const id = idPattern[0];
            const similarFile = files.find((f) => f.includes(id));
            if (similarFile) {
              const similarPath = `${uploadDir}${similarFile}`;
              logger.info(`Found a similar file: ${similarPath}`);
              const imageContent = fs.readFileSync(similarPath, "base64");
              logger.info(`Similar image successfully read: ${similarPath}`);
              cache.setCache(cacheKey, imageContent);
              return imageContent;
            }
          }
        }
      } catch (error) {
        logger.error(`Failed to search for similar files: ${error.message}`);
      }
    }

    // Don't use default images - we want to use only original images
    // If image is not found, return empty string
    logger.warn(
      `Unable to load image: ${imagePath} - after trying all alternatives`
    );
    return "";
  }

  /**
   * Prepare template data for certificate with optimized file handling
   * @param {Object} template
   * @param {String} isoCode
   * @returns {Promise<Object>}
   */
  async prepareTemplateData(template, isoCode = "en") {
    try {
      if (!template) {
        logger.warn("Template not found, using in-memory default template");
        // Create a default template in memory
        template = {
          name: "Default Template",
          isDefault: true,
          technicalReferent: {
            name: "Dr Mathias MONDO",
            title: "Référent technique",
            signature: "./public/logos/signaturemondo.PNG",
          },
          coordinator: {
            name: "M. Désiré Boniface AMBADIANGGG",
            title: "Coordinateur Général",
            signature: "./public/logos/signatureCoordonateur.png",
          },
          logos: {
            main: "./public/logos/xkorin.png",
            band: "./public/logos/bande.png",
            partner: "./public/logos/main_humanbet.png",
          },
          certificationPeriod: 12,
          translations: {
            fr: {
              awarded_to: "EST DÉCERNÉ À",
              validity: "VALIDITÉ",
              verification_title:
                "Pour vérifier l'authenticité de cette notation",
              technical_referent_title: "Référent technique",
              coordinator_title: "Coordinateur Général",
              auditor_title: "AUDITEUR",
            },
            en: {
              awarded_to: "AWARDED TO",
              validity: "VALID UNTIL",
              verification_title:
                "To verify the authenticity of this certificate",
              technical_referent_title: "Technical referent",
              coordinator_title: "General Coordinator",
              auditor_title: "AUDITOR",
            },
          },
        };
      }

      logger.info("Starting template data preparation");
      logger.info(`Received image paths:
        Main logo: ${template.logos?.main}
        Partner logo: ${template.logos?.partner}
        Technical signature: ${template.technicalReferent?.signature}
        Coordinator signature: ${template.coordinator?.signature}
      `);

      // Utility function to normalize paths
      const normalizePath = (path) => {
        if (!path) return null;

        // Remove the dot at the beginning if it exists
        let normalizedPath = path.replace(/^\./, "");

        // Ensure the path starts with /public/
        normalizedPath = normalizedPath.replace(/^\/?(public\/)?/, "/public/");

        // Build the absolute path
        const absolutePath = process.cwd() + normalizedPath;

        logger.info(`Normalized path: ${path} -> ${absolutePath}`);
        return absolutePath;
      };

      // Normalize all image paths
      if (template.logos) {
        if (template.logos.main) {
          template.logos.main = normalizePath(template.logos.main);
        }
        if (template.logos.partner) {
          template.logos.partner = normalizePath(template.logos.partner);
        }
        if (template.logos.band) {
          template.logos.band = normalizePath(template.logos.band);
        }
      }

      if (template.technicalReferent?.signature) {
        template.technicalReferent.signature = normalizePath(
          template.technicalReferent.signature
        );
      }

      if (template.coordinator?.signature) {
        template.coordinator.signature = normalizePath(
          template.coordinator.signature
        );
      }

      // Load images with detailed logs
      const loadImage = async (path, description) => {
        if (!path) {
          logger.warn(`Missing path for ${description}`);
          return "";
        }

        const content = await this.getImageBase64(path);
        logger.info(
          `Image ${description} ${
            content ? "loaded successfully" : "not found"
          }`
        );
        return content;
      };

      const [
        xkorinLogo,
        partnerLogo,
        bandImage,
        technicalReferentSignature,
        coordinatorSignature,
      ] = await Promise.all([
        loadImage(template.logos?.main, "main logo"),
        loadImage(template.logos?.partner, "partner logo"),
        loadImage(template.logos?.band, "band"),
        loadImage(template.technicalReferent?.signature, "technical signature"),
        loadImage(template.coordinator?.signature, "coordinator signature"),
      ]);

      // Get translations using fallback mechanism
      const translations = template.translations || {};
      const languageTranslations =
        translations[isoCode] || translations.fr || {};

      // Check image content
      logger.info(`
        Image status:
        Main logo: ${xkorinLogo ? "Present" : "Missing"}
        Partner logo: ${partnerLogo ? "Present" : "Missing"}
        Band: ${bandImage ? "Present" : "Missing"}
        Technical signature: ${
          technicalReferentSignature ? "Present" : "Missing"
        }
        Coordinator signature: ${coordinatorSignature ? "Present" : "Missing"}
      `);
      const finalMainLogo =
        xkorinLogo ||
        (fs.existsSync("./public/templates/main_humanbet.png")
          ? fs.readFileSync("./public/templates/main_humanbet.png", "base64")
          : "");
      // Prepare data with all template variables
      const preparedData = {
        xkorinLogo,
        mainLogo: finalMainLogo,
        partnerLogo,
        bandImage,
        technicalReferentSignature,
        coordinatorSignature,
        technicalReferent:
          template.technicalReferent?.name || "Dr Mathias MONDO",
        technicalReferentTitle:
          template.technicalReferent?.title || "Technical referent",
        coordinator:
          template.coordinator?.name || "Mr. Désiré Boniface AMBADIANG",
        coordinatorTitle: template.coordinator?.title || "General Coordinator",
        awarded_to: languageTranslations.awarded_to || "AWARDED TO",
        validity: languageTranslations.validity || "VALID UNTIL",
        verification_title:
          languageTranslations.verification_title ||
          "To verify the authenticity of this certificate",
        technical_referent_title:
          languageTranslations.technical_referent_title || "Technical referent",
        coordinator_title:
          languageTranslations.coordinator_title || "General Coordinator",
        auditor_title: languageTranslations.auditor_title || "AUDITOR",
        certified: languageTranslations.certified || "CERTIFIED",
        additional_info:
          template.additionalInfo || "Additional certificate information",
      };

      logger.info("Template data prepared successfully");
      return preparedData;
    } catch (error) {
      logger.error(`Error preparing template data: ${error.message}`);
      throw error;
    }
  }
}

module.exports = CertificateTemplateRepository;
