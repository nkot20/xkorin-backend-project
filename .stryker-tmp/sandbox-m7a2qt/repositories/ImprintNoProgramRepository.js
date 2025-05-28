// @ts-nocheck
const logger = require('../logger');
const ImprintNoProgram = require('../models/ImprintNoProgram');

class ImprintNoProgramRepository {
    async create(payload) {
        try {
            return await ImprintNoProgram.create(payload);
        } catch (error) {
            logger.error("Error creating imprint without program: ", error);
            throw error;
        }
    }

    async findById(id) {
        try {
            return await ImprintNoProgram.findById(id);
        } catch (error) {
            logger.error("Error finding imprint without program by ID: ", error);
            throw error;
        }
    }

    async findAll() {
        try {
            return await ImprintNoProgram.find();
        } catch (error) {
            logger.error("Error finding all imprints without program: ", error);
            throw error;
        }
    }
}

module.exports = new ImprintNoProgramRepository(); 