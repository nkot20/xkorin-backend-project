require('dotenv').config();
const mongoose = require('mongoose');
const institutionService = require("../services/InstitutionService");
const programRepository = require("../repositories/ProgramRepository");
const INSTITUTIONNAME = require("../config/institution");
const Program = require("../models/Program");
const Institution = require("../models/Institution");
const programImprintService = require("../services/ProgramImprintService");
const {ObjectId} = require("mongodb");
const logger = require('../logger');

class ProgramService {
    async create(payload) {
        try {
            const program = await programRepository.findOneByName(payload.name);

            if (payload.targetInstitutionId === "Nothing") {
                const institution = await institutionService.getInstitutionByName(INSTITUTIONNAME.NAME);
                payload.targetInstitutionId = institution._id;
            }

            if (program) {
                throw new Error('Program already exists');
            }
            const newProgram = await programRepository.save(payload);
            await Promise.all(payload.imprintIds.map(async (imprintId) => {
                return await programImprintService.create({imprintId, programId: newProgram._id})
            }))
        } catch (error) {
            throw error;
        }
    }

    async update(id, payload) {
        try {
            return await programRepository.updateOne(id, payload);
        } catch (error) {
            throw error;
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
            return await programRepository.findById(id);
        } catch (error) {
            throw error;
        }
    }

    async listProgramsByInstitutionWithoutPagination(institutionId) {
        try {
            return await programRepository.findByInstitutionWithoutPagination(institutionId);
        } catch (error) {
            throw error;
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
            throw error;
        }
    }
    
    async getDetailsByCode(codeId) {
        try {
            return await programRepository.findByCode(codeId);
        } catch (error) {
            throw error;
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
}

module.exports = new ProgramService();
