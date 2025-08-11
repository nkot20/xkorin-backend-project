const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const InstitutionNotFoundError = require("../exceptions/Institution/InstitutionNotFoundError");
const logger = require("../logger");
const InstitutionService = require("../services/InstitutionService");
const InstitutionRepository = require("../repositories/InstitutionRepository");
const InstitutionUpdateError = require('../exceptions/Institution/InstitutionUpdateError');
const mongoose = require('mongoose');
const { isValidObjectId } = require('mongoose');


class InstitutionController {
  async getAllActiveInstitutions(req, res, next) {
    try {
      logger.info("getAllActiveInstitutions called");
      const status = "Active";
      const response = await InstitutionService.getAllInstitutionsByStatuts(
        status
      );
      res.status(200).json(response);
    } catch (error) {
      logger.error(`Error in getAllActiveInstitutions: ${error.message}`);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }
    }
  }

  /**
   * Create a new institution.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async createInstitution(req, res, next) {
    try {
      const payload = req.body;
      const response = await InstitutionService.createInstitution(payload);
      res
        .status(201)
        .json({ message: "Institution saved successfully", response });
    } catch (error) {
      logger.error(`Error in createInstitution: ${error.message}`);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }
    }
  }

async getInstitutionWithCompany(req, res, next) {
  try {
    const { institutionId } = req.params;

    // Retrieve the institution by ID via the InstitutionRepository
    const institution = await InstitutionRepository.findById(institutionId);

    if (!institution) {
      return res.status(404).json({
        message: "Institution not found.",
      });
    }

    // Renvoi des informations de l’institution
    return res.status(200).json({ institution });

  } catch (error) {
    logger.error("Error with getInstitutionWithCompany:", error);
    next(new GeneralInternalServerError());
  }
}


  /**
   * Get all institutions.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async getAllInstitutions(req, res, next) {
    try {
      const status = req.query.status;

      let institutions;
      if (status) {
        // if status is specified, filter by status
        institutions = await InstitutionService.getAllInstitutionsByStatuts(
          status
        );
      } else {
        // if no status is specified, get all institutions
        institutions = await InstitutionService.getAllInstitutions();
      }

      res.status(200).json({
        message: "Institutions retrieved successfully",
        count: institutions.length,
        institutions: institutions,
      });
    } catch (error) {
      logger.error(`Error in getAllInstitutions: ${error.message}`);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }
    }
  }

  /**
   * Get a single institution by ID.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async getInstitutionById(req, res, next) {
    try {
      const { institutionId } = req.params;

      if (!isValidObjectId(institutionId)) {
        throw new InstitutionInvalidIdError(institutionId);
      }

      const institution = await InstitutionService.getInstitutionById(institutionId);
      if (!institution) {
        throw new InstitutionNotFoundError();
      }

      return res.status(200).json(institution);

    } catch (error) {
      // ⚠️ Si "CustomError is not defined" arrivait ici, c’est parce que tu faisais
      // "error instanceof CustomError". On évite totalement cette référence.
      logger.error(`Error in getInstitutionById: ${error?.message}`);

      if (error?.isCustomError || (error?.code && typeof error?.getMessage === 'function')) {
        return res.status(error.status || 500).json({
          code: error.code,
          message: error.getMessage?.(req.lang) ?? error.message,
        });
      }

      return next(new GeneralInternalServerError());
    }
  }

  // Petite util pour whitelister ce qui peut être modifié
 pickUpdatableFields(body) {
  const allowed = [
    'subCategoryId',
    'name',
    'email',
    'status',
    'type',
    'phoneNumber',
    'address',           // objet {rue, rue2, city, state, country, postcode}
    'customization',     // objet {logo, signature}
    'agreements',
    'description',
    'business_code',
  ];

  const payload = {};
  for (const key of allowed) {
    if (body[key] !== undefined) payload[key] = body[key];
  }
  return payload;
}

async updateInstitutionById(req, res, next) {
  try {
    const { institutionId } = req.params;

    if (!isValidObjectId(institutionId)) {
      throw new InstitutionInvalidIdError(institutionId);
    }

    const updates = pickUpdatableFields(req.body);

    // Sécurités supplémentaires (évite _id, createdAt, updatedAt, etc.)
    delete updates._id;
    delete updates.createdAt;
    delete updates.updatedAt;

    const updated = await InstitutionService.updateInstitutionById(institutionId, updates);

    if (!updated) {
      throw new InstitutionNotFoundError();
    }

    return res.status(200).json(updated);

  } catch (error) {
    logger.error(`Error in updateInstitutionById: ${error?.message}`);

    if (error?.isCustomError || (error?.code && typeof error?.getMessage === 'function')) {
      return res.status(error.status || 500).json({
        code: error.code,
        message: error.getMessage?.(req.lang) ?? error.message,
      });
    }

    return next(new GeneralInternalServerError());
  }
}


  /**
   * Get institutions by type.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async getInstitutionsByType(req, res, next) {
    try {
      const type = req.params.type;
      const institutions = await InstitutionService.getInstitutionsByType(type);
      res.status(200).json(institutions);
    } catch (error) {
      logger.error(`Error in getInstitutionsByType: ${error.message}`);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }
    }
  }

  /**
   * Update institution after first login.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async updateAfterFirstLogin(req, res, next) {
    try {
      const { institutionId, userId } = req.params;
      const payload = req.body;
      const updatedInstitution =
        await InstitutionService.updateAfterFirstInscription(
          userId,
          institutionId,
          payload
        );
      res.status(200).json({
        message: "Institution updated successfully",
        updatedInstitution,
      });
    } catch (error) {
      logger.error(`Error in updateAfterFirstLogin: ${error.message}`);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }
    }
  }
}
module.exports = new InstitutionController();
