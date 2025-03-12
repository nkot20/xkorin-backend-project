const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const logger = require("../logger");
const ParticipantService = require("../services/ParticipantService");
const programService = require("../services/ProgramService");
const { ParticipantStatus } = require("../utils/enum");
const {
  ParticipantNotFoundError,
  ParticipantCreationFailedError,
  ParticipantAlreadyExistsError,
  InvalidCSVFormatError,
  InvalidStatusTransitionError,
} = require("../exceptions");
const config = require("../config/config");
const csv = require('csv-parser');
const fs = require('fs');

class ParticipantController {
  /**
   * @route POST /create
   * @desc Create a new participant for a program
   * @access Private
   */
  async createParticipant(req, res) {
    try {
      const participantData = {
        name: req.body.name,
        email: req.body.email,
        tel: req.body.tel || null,
        programId: req.body.programId,
        promoterName: req.body.promoterName || null,
        companyName: req.body.companyName || null,
      };

      const participant = await ParticipantService.createParticipant(
        participantData
      );

      return res.status(201).json({
        success: true,
        message: "Participant created successfully",
        data: participant,
      });
    } catch (error) {
      logger.error(`Error in createParticipant: ${error.message}`);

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
   * @route POST /import
   * @desc Import participants from CSV file
   * @access Private
   */
  async importParticipants(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const programId = req.body.programId;
      const result = await ParticipantService.importParticipantsFromCSV(
        req.file,
        programId
      );

      res.status(200).json(result);
    } catch (error) {
      logger.error("Error in importParticipants controller:", error.message);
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
   * @route GET /program/:programId
   * @desc Get all participants for a program
   * @access Private
   */
  async getParticipantsByProgram(req, res) {
    try {
      const programId = req.params.programId;
      const participants = await ParticipantService.getParticipantsByProgram(
        programId
      );

      res.status(200).json(participants);
    } catch (error) {
      logger.error("Error in getParticipantsByProgram controller:", error);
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
   * @route GET /code/:code
   * @desc Get participant by code
   * @access Public
   */
  async getParticipantByCode(req, res) {
    try {
      const code = req.params.code;
      const participant = await ParticipantService.getParticipantByCode(code);

      res.status(200).json(participant);
    } catch (error) {
      logger.error("Error in getParticipantByCode controller:", error.message);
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
   * @route POST /link-usager
   * @desc Link a usager to a participant by code
   * @access Public
   */
  async linkUsagerToParticipant(req, res) {
    try {
      const { code, usagerId } = req.body;
      const updatedParticipant =
        await ParticipantService.updateParticipantUsager(code, usagerId);

      res.status(200).json(updatedParticipant);
    } catch (error) {
      logger.error(
        "Error in linkUsagerToParticipant controller:",
        error.message
      );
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
   * @route POST /upload
    * @desc Upload a list of participants from a CSV file for a program
    * @access Private
    */
   async uploadParticipants(req, res) {
     try {
       const { institutionId } = req.params; // Récupérer l'ID de l'institution
       const filePath = req.file.path; // Chemin du fichier CSV uploadé
 
       if (!filePath) {
         return res.status(400).json({
           success: false,
           message: "No CSV file uploaded",
         });
       }
 
       const participantsData = [];
 
       // Lire et parser le fichier CSV
       fs.createReadStream(filePath)
         .pipe(csv())
         .on('data', (row) => {
           // Valider et formater chaque ligne du CSV
           participantsData.push({
             email: row.email,
             tel: row.tel || null,
             programId: row.programId,
             promoterName: row.promoterName || null,
             companyName: row.companyName || null,
           });
         })
         .on('end', async () => {
           try {
             // Appeler le service pour créer les participants
             const createdParticipants = await ParticipantService.createParticipantsFromCSV(
               participantsData,
               institutionId
             );
 
             return res.status(201).json({
               success: true,
               message: "Participants uploaded successfully",
               data: createdParticipants,
             });
           } catch (error) {
             logger.error(`Error in uploadParticipants: ${error.message}`);
 
             if (error instanceof CustomError) {
               res.status(error.status).json({
                 code: error.code,
                 message: error.getMessage(req.lang),
               });
             } else {
               throw new GeneralInternalServerError();
             }
           } finally {
             // Supprimer le fichier CSV après traitement
             fs.unlinkSync(filePath);
           }
         });
     } catch (error) {
       logger.error(`Error in uploadParticipants: ${error.message}`);
 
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

module.exports = new ParticipantController();
