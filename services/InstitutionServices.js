const InstitutionRepository = require("../repositories/InstitutionRepository");

class InstitutionService {
  /**
   * Retrieve all institutions.
   * @returns {Promise<Array>} - A promise that resolves to an array of institutions.
   */
  async getAllInstitutions() {
    try {
      return await InstitutionRepository.findAll();
    } catch (error) {
      // Implement more sophisticated error handling if needed
      throw error;
    }
  }

  /**
   * Create a new institution.
   * @param {Object} payload - The institution data to create.
   * @returns {Promise<Object>} - A promise that resolves to the created institution.
   */
  async createInstitution(payload) {
    try {
      return await InstitutionRepository.create(payload);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Retrieve an institution by its ID.
   * @param {String} id - The ID of the institution to retrieve.
   * @returns {Promise<Object>} - A promise that resolves to the institution data.
   */
  async getInstitutionById(id) {
    try {
      return await InstitutionRepository.findById(id);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new InstitutionService();
