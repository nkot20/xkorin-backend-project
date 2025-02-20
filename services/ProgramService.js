require('dotenv').config();
const institutionService = require("../services/InstitutionService");
const programRepository = require("../repositories/ProgramRepository");
const INSTITUTIONNAME = require("../config/institution");
const Program = require("../models/Program");
const Institution = require("../models/Institution");
const programImprintService = require("../services/ProgramImprintService");
const {ObjectId} = require("mongodb");
const logger = require('../logger');
const InstitutionNotFoundError = require('../exceptions/Institution/InstitutionNotFoundError');
const ProgramNotFoundError = require('../exceptions/programs/ProgramNotFoundError');
const ProgramCreationFailedError = require('../exceptions/programs/ProgramCreationFailedError');
const ProgramUpdateFailedError = require('../exceptions/programs/ProgramUpdateFailedError');
const ProgramDeleteFailedError = require('../exceptions/programs/ProgramDeleteFailedError');
const GeneralInternalServerError = require('../exceptions/GeneralInternalServerError');
const ProgramAlreadyExistsError = require('../exceptions/programs/ProgramAlreadyExistsError');
const { ProgramStatus} = require('../utils/enum');
const UsagerRepository = require('../repositories/UsagerRepository');
class ProgramService {
    async create(payload) {
        try {
            const institution = await institutionService.getInstitutionById(payload.institutionId);
            if (!institution) {
                throw new InstitutionNotFoundError();
            }
    
            const program = await programRepository.findOneByName(payload.name);
            if (program) {
                throw new ProgramAlreadyExistsError();
            }
    
            if (payload.targetInstitutionId === "Nothing") {
                const defaultInstitution = await institutionService.getInstitutionByName(INSTITUTIONNAME.NAME);
                payload.targetInstitutionId = defaultInstitution._id;
            }
    
            payload.status = ProgramStatus.IDENTIFICATION_OF_BENEFICIARIES;
    
            const newProgram = await programRepository.save(payload);
    
            await Promise.all(payload.imprintIds.map(async (imprintId) => {
                return await programImprintService.create({ imprintId, programId: newProgram._id });
            }));
    
            return newProgram;
    
        } catch (error) {
            logger.error('Error creating program:', error);
            const knownErrors = [
                ProgramNotFoundError,
                InstitutionNotFoundError,
                ProgramAlreadyExistsError
            ];
            
            if (knownErrors.some(err => error instanceof err)) {
                throw error;
            }            
        }
    }
    
    

    async update(id, payload) {
        try {
            const updatedProgram = await programRepository.updateOne(id, payload);
            if (!updatedProgram) {
                throw new ProgramNotFoundError();
            }
            return updatedProgram;
        } catch (error) {
            logger.error('Error updating program:', error);
            throw new ProgramUpdateFailedError();
        }
    }

    async getAll() {
        try {
            return await programRepository.find();
        } catch (error) {
            throw error;
        }
    }

    async getByName(name) {
        try {
            return await programRepository.findOneByName(name);
        } catch (error) {
            throw error;
        }
    }

    async getById(id) {
        try {
            const program = await programRepository.findById(id);
            if (!program) {
                throw new ProgramNotFoundError();
            }
            return program;
        } catch (error) {
            logger.error('Error fetching program by ID:', error);
            throw new GeneralInternalServerError();
        }
    }

    async getByIds(programIds) {
        // Fetch all programs where _id is in the list of programIds
        return Program.find({ _id: { $in: programIds } });
      }

    async listProgramsByInstitutionWithoutPagination(institutionId) {
        try {
            return await programRepository.findByInstitutionWithoutPagination(institutionId);
        } catch (error) {
            throw new GeneralInternalServerError();
        }
    }

    async listProgramsByInstitution(institutionId, options) {
        try {
            const searchRegex = new RegExp(options.search, 'i');
    
            // Calculate the number of documents to skip for pagination
            const skip = (options.page - 1) * options.limit;
    
            // Search for programs by institutionId and name with pagination and sorting
            const programs = await Program.find({
                institutionId: new ObjectId(institutionId),
                $or: [
                    { name: { $regex: searchRegex } },
                    { targetName: { $regex: searchRegex } }
                ]
            })
                .select('code name archived createdAt updatedAt targetInstitutionId numberOfParticipants amount')
                .sort({ [options.sortBy]: options.sortDirection }) // Sort based on options
                .skip(skip) // Skip documents for pagination
                .limit(options.limit); // Limit the results
    
            // If programs are found, fetch target institution information
            const institutionIds = programs.map(program => program.targetInstitutionId).filter(id => id);
    
            // Find the corresponding institutions
            const institutions = await Institution.find({ _id: { $in: institutionIds } })
                .select('name _id');
    
            // Associate institution data with programs
            const programsWithInstitutionData = programs.map(program => {
                const targetInstitution = institutions.find(inst => inst._id.equals(program.targetInstitutionId));
                return {
                    ...program._doc,
                    targetInstitution: targetInstitution ? { _id: targetInstitution._id, name: targetInstitution.name } : null
                };
            });
    
            // Calculate the total number of programs for pagination
            const totalPrograms = await Program.countDocuments({
                institutionId: new ObjectId(institutionId),
                $or: [
                    { name: { $regex: searchRegex } },
                    { targetName: { $regex: searchRegex } }
                ]
            });
    
            // Calculate the total number of pages
            const totalPages = Math.ceil(totalPrograms / options.limit);
    
            // Determine if there is a next or previous page
            const hasNextPage = options.page < totalPages;
            const hasPrevPage = options.page > 1;
    
            // Determine the next and previous pages
            const nextPage = hasNextPage ? options.page + 1 : null;
            const prevPage = hasPrevPage ? options.page - 1 : null;
    
            // Return the results with pagination
            return {
                programs: programsWithInstitutionData,
                pagination: {
                    hasNextPage,
                    hasPrevPage,
                    limit: options.limit,
                    nextPage,
                    page: options.page, // Current page
                    pagingCounter: skip + 1, // Pagination counter
                    prevPage,
                    totalDocs: totalPrograms, // Total number of documents
                    totalPages
                }
            };
        } catch (error) {
            logger.error('Error listing programs:', error);
            throw new GeneralInternalServerError();
        }
    }
    
    async getDetailsByCode(codeId) {
        try {
            return await programRepository.findByCode(codeId);
        } catch (error) {
            throw new GeneralInternalServerError();
        }
    }


    async getDetails(programId, options) {
        try {
            return await programRepository.get;
        } catch (error) {
            throw error;
        }
    }

    async archivedProgram(id) {
        try {
            return await programRepository.archiveProgram(id);
        } catch (error) {
            throw error;
        }
    }

    async delete(id) {
        try {
            const result = await programRepository.deleteOne(id);
            if (!result) {
                throw new ProgramNotFoundError();
            }
            return result;
        } catch (error) {
            logger.error('Error deleting program:', error);
            throw new ProgramDeleteFailedError();
        }
    }

    async getProgramsAffiliatedByUsagerId(usagerId) {
        try {
          // 1. Check if the user (usager) exists
          const usager = await  UsagerRepository.getUsagerById(usagerId);
          if (!usager) {
            throw new UsagerNotFoundError();
          }
      
          // 2. Retrieve all distinct program IDs from exams linked to the user
          const programIds = await programRepository.findDistinctProgramIdsByUsagerId(usagerId);
          if (!programIds.length) {
            // Return an empty object if no programs are found
            return {};
          }
      
          // 3. Fetch the list of programs corresponding to the retrieved IDs
          const programs = await this.getByIds(programIds);
      
          // 4. Organize programs by status
          const groupedPrograms = programs.reduce((acc, program) => {
            const status = program.status || 'UNKNOWN'; // Default status if missing
            if (!acc[status]) {
              acc[status] = [];
            }
            acc[status].push(program);
            return acc;
          }, {});
      
          return groupedPrograms;
        } catch (error) {
          logger.error(`Error in getProgramsAffiliatedByUsagerId: ${error.message}`);
          throw error;
        }
    }
}

module.exports = new ProgramService();
