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

      res.status(200).json({
        success: true,
        message:
          req.lang === "fr"
            ? "Imprints récupérés avec succès"
            : "Imprints retrieved successfully",
        data: result,
      });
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

      res.status(200).json({
        success: true,
        message:
          req.lang === "fr"
            ? "Imprint récupéré avec succès"
            : "Imprint retrieved successfully",
        data: {
          imprint,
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
}

module.exports = new ImprintCrudController();
