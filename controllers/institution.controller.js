const CustomError = require('../exceptions/CustomError');
const GeneralInternalServerError = require('../exceptions/GeneralInternalServerError');
const logger = require('../logger');
const InstitutionService = require('../services/InstitutionService');

class InstitutionController {


    async getAllActiveInstitutions(req, res, next) {
        try {
            logger.info('getAllActiveInstitutions called');
            const status = "Active";
            const response = await InstitutionService.getAllInstitutionsByStatuts(status);
            res.status(200).json(response);
        } catch (error) {
            logger.error(`Error in getAllActiveInstitutions: ${error.message}`);
            if (error instanceof CustomError) {
                res.status(error.status).json({ 
                  code: error.code, 
                  message: error.getMessage(req.lang) 
                });
              } else {
                throw new GeneralInternalServerError()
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
            res.status(201).json({ message: 'Institution saved successfully', response });
        } catch (error) {
            logger.error(`Error in createInstitution: ${error.message}`);
            if (error instanceof CustomError) {
                res.status(error.status).json({ 
                  code: error.code, 
                  message: error.getMessage(req.lang) 
                });
              } else {
                throw new GeneralInternalServerError()
              }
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
            const status = req.query.status || "Active"; // Par défaut "Active" si non spécifié
            const institutions = await InstitutionService.getAllInstitutionsByStatus(status);
            res.status(200).json(institutions);
        } catch (error) {
            logger.error(`Error in getAllInstitutions: ${error.message}`);
            if (error instanceof CustomError) {
                res.status(error.status).json({ 
                  code: error.code, 
                  message: error.getMessage(req.lang) 
                });
              } else {
                throw new GeneralInternalServerError()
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
            const id = req.params.id;
            const institution = await InstitutionService.getInstitutionById(id);
            
            if (!institution) {
                throw new InstitutionNotFoundError(`Institution with ID ${id} not found`);
            }

            res.status(200).json(institution);
        } catch (error) {
            logger.error(`Error in getInstitutionById: ${error.message}`);
            if (error instanceof CustomError) {
                res.status(error.status).json({ 
                  code: error.code, 
                  message: error.getMessage(req.lang) 
                });
              } else {
                throw new GeneralInternalServerError()
              }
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
                  message: error.getMessage(req.lang) 
                });
              } else {
                throw new GeneralInternalServerError()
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
            const updatedInstitution = await InstitutionService.updateAfterFirstInscription(userId, institutionId, payload);
            res.status(200).json({ message: 'Institution updated successfully', updatedInstitution });
        } catch (error) {
            logger.error(`Error in updateAfterFirstLogin: ${error.message}`);
            if (error instanceof CustomError) {
                res.status(error.status).json({ 
                  code: error.code, 
                  message: error.getMessage(req.lang) 
                });
              } else {
                throw new GeneralInternalServerError()
              }
        }
    }

}
module.exports = new InstitutionController();