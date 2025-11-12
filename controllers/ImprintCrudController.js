const imprintCrudService = require("../services/ImprintCrudService");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");

const handleErrorResponse = (res, error, lang = "fr") => {
  if (error instanceof CustomError) {
    return res.status(error.status).json({
      success: false,
      code: error.code,
      message: error.getMessage(lang),
    });
  }

  logger.error("Unhandled error:", error);
  return res.status(500).json({
    success: false,
    message:
      lang === "fr"
        ? "Une erreur interne est survenue"
        : "An internal error occurred",
  });
};

class ImprintCrudController {
  /**
   * Create a new imprint
   * @param {Request} req - Express Request
   * @param {Response} res - Express Response
   */
  async createImprint(req, res) {
    try {
      const imprint = await imprintCrudService.createImprint(req.body);

      res.status(201).json({
        success: true,
        message:
          req.lang === "fr"
            ? "Imprint créé avec succès"
            : "Imprint created successfully",
        data: {
          imprint,
        },
      });
    } catch (error) {
      handleErrorResponse(res, error, req.lang);
    }
  }

  /**
   * Get all imprints
   * @param {Request} req - Express Request
   * @param {Response} res - Express Response
   */
  async getAllImprints(req, res) {
    try {
      const { page, limit } = req.query;
      const options = {};

      if (page) options.page = page;
      if (limit) options.limit = limit;

      const result = await imprintCrudService.getAllImprints(options);

      // Transform imprints to show only the requested language
      const lang = req.lang || "en";
      const transformed = this.transformImprintsToLanguage(result, lang);

      // Extract the array of imprints to return the same structure as getListImprint (/list2)
      // Should return [{ name: {...}, ... }] not { imprints: [...] }
      const imprints = transformed.imprints || transformed;

      return res.status(200).json(imprints);
    } catch (error) {
      handleErrorResponse(res, error, req.lang);
    }
  }

  /**
   * Get an imprint by its ID
   * @param {Request} req - Express Request
   * @param {Response} res - Express Response
   */
  async getImprintById(req, res) {
    try {
      const { id } = req.params;
      const imprint = await imprintCrudService.getImprintById(id);

      // Transform imprint to show only the requested language
      const lang = req.lang || "en";
      const transformedImprint = this.transformSingleImprint(imprint, lang);

      res.status(200).json({
        success: true,
        message:
          lang === "fr"
            ? "Empreinte récupérée avec succès"
            : "Imprint retrieved successfully",
        data: {
          imprint: transformedImprint,
        },
      });
    } catch (error) {
      handleErrorResponse(res, error, req.lang);
    }
  }

  /**
   * Update an imprint
   * @param {Request} req - Express Request
   * @param {Response} res - Express Response
   */
  async updateImprint(req, res) {
    try {
      const { id } = req.params;
      const updatedImprint = await imprintCrudService.updateImprint(
        id,
        req.body
      );

      res.status(200).json({
        success: true,
        message:
          req.lang === "fr"
            ? "Imprint mis à jour avec succès"
            : "Imprint updated successfully",
        data: {
          imprint: updatedImprint,
        },
      });
    } catch (error) {
      handleErrorResponse(res, error, req.lang);
    }
  }

  /**
   * Delete an imprint
   * @param {Request} req - Express Request
   * @param {Response} res - Express Response
   */
  async deleteImprint(req, res) {
    try {
      const { id } = req.params;
      const deletedImprint = await imprintCrudService.deleteImprint(id);

      res.status(200).json({
        success: true,
        message:
          req.lang === "fr"
            ? "Imprint supprimé avec succès"
            : "Imprint deleted successfully",
        data: {
          imprint: deletedImprint,
        },
      });
    } catch (error) {
      handleErrorResponse(res, error, req.lang);
    }
  }

  /**
   * Check if an imprint exists
   * @param {Request} req - Express Request
   * @param {Response} res - Express Response
   */
  async checkImprintExists(req, res) {
    try {
      const { id } = req.params;
      const exists = await imprintCrudService.imprintExists(id);

      res.status(200).json({
        success: true,
        message:
          req.lang === "fr" ? "Vérification effectuée" : "Check completed",
        data: {
          exists,
        },
      });
    } catch (error) {
      handleErrorResponse(res, error, req.lang);
    }
  }

  /**
   * Transform a single imprint to show only the requested language
   * @param {Object} imprint - Imprint object with multilingual fields
   * @param {string} lang - Language code (fr/en)
   * @returns {Object} Transformed imprint
   */
  transformSingleImprint(imprint, lang) {
    if (!imprint) return imprint;

    const transformed = {
      _id: imprint._id,
      slug: imprint.slug,
      name: imprint.name?.[lang] || imprint.name?.fr || imprint.name,
      number: imprint.number,
      color: imprint.color,
      objective:
        imprint.objective?.[lang] || imprint.objective?.fr || imprint.objective,
      description:
        imprint.description?.[lang] ||
        imprint.description?.fr ||
        imprint.description,
      indicators:
        imprint.indicators?.[lang] ||
        imprint.indicators?.fr ||
        imprint.indicators,
      utility:
        imprint.utility?.[lang] || imprint.utility?.fr || imprint.utility,
      isAddedForAnInstitution: imprint.isAddedForAnInstitution,
      institutionId: imprint.institutionId,
      createdAt: imprint.createdAt,
      updatedAt: imprint.updatedAt,
    };

    return transformed;
  }

  /**
   * Transform imprints data to show only the requested language
   * @param {Object} result - Result from service (with pagination or direct array)
   * @param {string} lang - Language code (fr/en)
   * @returns {Object} Transformed result
   */
  transformImprintsToLanguage(result, lang) {
    // Handle paginated results
    if (result.imprints && Array.isArray(result.imprints)) {
      return {
        ...result,
        imprints: result.imprints.map((imprint) =>
          this.transformSingleImprint(imprint, lang)
        ),
      };
    }

    // Handle direct array results
    if (Array.isArray(result)) {
      return result.map((imprint) =>
        this.transformSingleImprint(imprint, lang)
      );
    }

    return result;
  }
}

module.exports = new ImprintCrudController();
