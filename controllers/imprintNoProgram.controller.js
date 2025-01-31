const CustomError = require('../exceptions/CustomError');
const GeneralInternalServerError = require('../exceptions/GeneralInternalServerError');
const logger = require('../logger');
const ImprintNoProgramService = require('../services/ImprintNoProgramService');

class ImprintNoProgramController {
    /**
     * Create a new imprint without a program
     */
    async createImprintNoProgram(req, res) {
        try {
            const newImprintNoProgram = await ImprintNoProgramService.create(req.body);
            return res.status(201).json(newImprintNoProgram);
        } catch (error) {
            logger.error("Error creating imprint without program:", error);
            if (error instanceof CustomError) {
                res.status(error.status).json({ 
                  code: error.code, 
                  message: error.getMessage(req.lang) 
                });
            } else {
                throw new GeneralInternalServerError();
            }
        }
    }

    /**
     * Get imprint without program by ID
     */
    async getImprintNoProgramById(req, res) {
        try {
            const imprintNoProgram = await ImprintNoProgramService.getById(req.params.id);
            return res.status(200).json(imprintNoProgram);
        } catch (error) {
            logger.error("Error fetching imprint without program by ID:", error);
            if (error instanceof CustomError) {
                res.status(error.status).json({ 
                  code: error.code, 
                  message: error.getMessage(req.lang) 
                });
            } else {
                throw new GeneralInternalServerError();
            }
        }
    }

    /**
     * Get all imprints without program
     */
    async getAllImprintsNoProgram(req, res) {
        try {
            const imprintsNoProgram = await ImprintNoProgramService.getAll();
            return res.status(200).json(imprintsNoProgram);
        } catch (error) {
            logger.error("Error fetching all imprints without program:", error);
            if (error instanceof CustomError) {
                res.status(error.status).json({ 
                  code: error.code, 
                  message: error.getMessage(req.lang) 
                });
            } else {
                throw new GeneralInternalServerError();
            }
        }
    }
}

module.exports = new ImprintNoProgramController(); 