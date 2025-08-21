const Program = require('../models/Program');
const Imprint = require('../models/Imprint');
const ProgramImprint = require('../models/ProgramImprint');
const logger = require('../logger');
const GeneralInternalServerError = require('../exceptions/GeneralInternalServerError');
class ProgramImprintRepository {

    async create(payload) {
        try {
            const program = await Program.findById(payload.programId);
            const imprint = await Imprint.findById(payload.imprintId);
            if (!program)
                throw new Error("Program doesn't exist");
            if (!imprint)
                throw new Error("Imprint doesn't exist");
            return await ProgramImprint.create(payload);
        } catch (error) {
            logger.error("Something went to wrong ", error);
            throw GeneralInternalServerError()
        }
    }


    async findImprintByProgramId(programId) {
        try {
            return await Imprint.find({programId});
        } catch (error) {
            logger.error("Error creating profil: ", error);
            throw GeneralInternalServerError()
        }
    }
 
    async findImprintsByProgramId(programId){
        try{
            const programImprints = await ProgramImprint
            .find({ programId })
            .populate('imprintId');
        
          programImprints.sort((a, b) => {
            return a.imprintId.number - b.imprintId.number;
          });
          return programImprints;
        }catch(error){
            logger.error("Error find ImprintByProgramId: ", error)
            throw GeneralInternalServerError()
        }       
      }

      async insertMany(payloadArray){
        // Bulk insert
        return ProgramImprint.insertMany(payloadArray);
      }

      async deleteByProgramId(programId) {
        try {
          return await ProgramImprint.deleteMany({ programId });
        } catch (error) {
          logger.error("Error deleting program imprints by programId: ", error);
          throw new GeneralInternalServerError();
        }
      }
}

module.exports = new ProgramImprintRepository();