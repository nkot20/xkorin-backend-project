const CustomError = require('../exceptions/CustomError');
const GeneralInternalServerError = require('../exceptions/GeneralInternalServerError');
const logger = require('../logger');
const programImprintService = require('../services/ProgramImprintService');
const ProgramImprintService = require('../services/ProgramImprintService');

class ImprintProgramController {
    /**
     * Create a new program imprint
     */
    async createProgramImprint(req, res) {
        try {
            const newProgramImprint = await ProgramImprintService.create(req.body);
            return res.status(201).json(newProgramImprint);
        } catch (error) {
            logger.error("Error creating program imprint:", error);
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

    async createImprintsProgramMultiple(req, res) {
      try {
        const { programId, imprintIds } = req.body;

        // Vérifier la structure de la requête
        if (!programId || !Array.isArray(imprintIds) || imprintIds.length === 0) {
            throw new ProgramImprintInvalidDataError();
        }

        // Construire le tableau d'objets à insérer
        const imprintsToCreate = imprintIds.map(imprintId => ({
            programId,
            imprintId
        }));

        // Insérer plusieurs imprints
        const newProgramImprints = await ProgramImprintService.createMultiple(imprintsToCreate);

        return res.status(201).json(newProgramImprints);
      } catch (error) {
          logger.error("Error creating program imprint:", error);
  
          if (error instanceof CustomError) {
              return res.status(error.status).json({
                  code: error.code,
                  message: error.getMessage(req.lang)
              });
          } 
  
          throw new GeneralInternalServerError();
      }
  }
  

    /**
     * Get participants and their associated companies for a given program
     */
    async getParticipantsAndCompanies(req, res) {
        try {
            const { programId } = req.params;
            const options = {
                search: req.query.search || '',
                page: parseInt(req.query.page, 10) || 1,
                limit: parseInt(req.query.limit, 10) || 10
            };

            const result = await ProgramImprintService.getParticipantsAndCompaniesByProgram(programId, options);
            return res.status(200).json(result);
        } catch (error) {
            logger.error("Error fetching participants and companies:", error);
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

    async getProgramImprints(req, res){
      try {
        const { programId } = req.params;
        const imprints = await programImprintService.getImprintsForProgram(programId);
        return res.status(200).json(imprints);
      } catch (error) {
        logger.error("Error fetching list Imprints For Program:", error);
        if (error instanceof CustomError) {
          res.status(error.status).json({ 
            code: error.code, 
            message: error.getMessage(req.lang) 
          });
        } else {
          throw new GeneralInternalServerError()
        }
      }
    };
}

module.exports = new ImprintProgramController();
