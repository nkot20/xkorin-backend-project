const Program = require('../models/Program');
const mongoose = require('mongoose');
const Exam = require("../models/Exam");

class ProgramRepository {
    async findOneByName(name) {
        try {
            return await Program.findOne({ name });
        } catch (error) {
            throw error;
        }
    }

    async save(program) {
        try {
            return await Program.create(program);
        } catch (error) {
            throw error;
        }
    }

    async updateOne(id, payload) {
        try {
            return await Program.updateOne({ _id: id }, payload);
        } catch (error) {
            throw error;
        }
    }

    async find() {
        try {
            return await Program.find();
        } catch (error) {
            throw error;
        }
    }

    async findById(id) {
        try {
            return await Program.findById(id);
        } catch (error) {
            throw error;
        }
    }

    async findByCode(code) {
        try {
            const program = await Program.findOne({ code });
    
            if (!program) {
                throw new Error(`Program with code "${code}" not found`);
            }
    
            return program;
        } catch (error) {
            console.error(`Error finding program by code "${code}":`, error.message);
            throw new Error('An error occurred while fetching the program by code. Please try again.');
        }
    }
    

    async findByInstitutionWithoutPagination(institutionId) {
        try {
            return await Program.find({ institutionId });
        } catch (error) {
            throw error;
        }
    }

    async aggregate(aggregationPipeline) {
        try {
            return await Program.aggregate(aggregationPipeline);
        } catch (error) {
            throw error;
        }
    }

    async aggregatePaginate(aggregate, options) {
        try {
            return await Program.aggregatePaginate(aggregate, options);
        } catch (error) {
            throw error;
        }
    }

    async archiveProgram(id) {
        try {
            return await Program.updateOne({ _id: id }, { archived: true });
        } catch (error) {
            throw error;
        }
    }

    async findByInstitutionId(id) {
        try {
            return  await Program.find({ id }).exec();

        } catch (error) {
            throw error;
        }
    }

    async countByStatus(status) {
        return Program.countDocuments({ status });
    }

    async  findDistinctProgramIdsByUsagerId(usagerId) {
        return Exam.distinct('programId', { usagerId });
      }
}

module.exports = new ProgramRepository();
