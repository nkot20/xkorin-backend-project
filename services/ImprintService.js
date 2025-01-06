const imprintRepository = require('../repositories/ImprintRepository');

class ImprintService {

  async getListImprint() {
    try {
      const imprints = await imprintRepository.getListImprint();
      return imprints;
    } catch (error) {
      throw error;
    }
  }

  async getVariablesForImprints(isoCode,profilId,imprintId){
    try {
      const imprints = await imprintRepository.getVariablesForImprints(
        isoCode,
        profilId,
        imprintId
    );
      return imprints;
    } catch (error) {
      throw error;
    }
  }



  /**
   * Retrieve remaining variables for the imprints based on subcategoryId, isoCode, etc.
   * @param {string} subcategoryId 
   * @param {string} isoCode 
   * @param {string} profilId 
   * @param {string} examId 
   * @returns {Promise<Array>}
   */
  async getRemainingVariables(subcategoryId, isoCode, profilId, examId) {
    try {
      const remainingVariables = await imprintRepository.getRemainingVariablesForImprints(
        subcategoryId,
        isoCode,
        profilId,
        examId
      );
      return remainingVariables;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Check if an exam is complete.
   * @param {string} subcategoryId 
   * @param {string} examId 
   * @returns {Promise<boolean>}
   */
  async isExamComplete(subcategoryId, examId) {
    try {
      const isComplete = await imprintRepository.isExamComplete(subcategoryId, examId);
      return isComplete;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Calculate the score for an imprint.
   * @param {string} imprintId 
   * @param {string} examId (optional, if required by the repository)
   * @returns {Promise<number>}
   */
  async calculateImprintScore(imprintId, examId) {
    try {
      const score = await imprintRepository.calculateImprintValue(imprintId, examId);
      return score;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Build the variable tree (dashboard data) for a given exam.
   * @param {string} examId 
   * @returns {Promise<Object>}
   */
  async buildDashboardData(examId) {
    try {
      const dashboardData = await imprintRepository.buildVariableTree(examId);
      return dashboardData;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Generate and retrieve files (certificate, dashboard) for a given exam.
   * @param {string} examId 
   * @returns {Promise<any>} - The structure depends on your repository’s implementation
   */
  async getCertificateAndDashboard(examId) {
    try {
      const files = await imprintRepository.getFiles(examId);
      return files;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get the confidence index (CCI) for a given exam.
   * @param {string} examId 
   * @returns {Promise<number>}
   */
  async getConfidenceIndex(examId) {
    try {
      const score = await imprintRepository.getConfidenceIndex(examId);
      return score;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get statistics (min, max, average, etc.) for imprints across all exams.
   * @returns {Promise<Array>}
   */
  async getImprintStatistics() {
    try {
      const statistics = await imprintRepository.calculateImprintStatisticsForAllExams();
      return statistics;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get the values of all imprints for a specific exam.
   * @param {string} examId 
   * @returns {Promise<Array>}
   */
  async getImprintsValues(examId) {
    try {
      const values = await imprintRepository.getValueToEachImprint(examId);
      return values;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get confidence index evolution for all exams of an institution for a given person.
   * @param {string} institutionId 
   * @param {string} personId 
   * @returns {Promise<Object>}
   */
  async getEvolutionForInstitution(institutionId, personId) {
    try {
      const data = await imprintRepository.getDatasForEachExamOfInstitution(institutionId, personId);
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get confidence index evolution for all exams of a given person.
   * @param {string} personId 
   * @returns {Promise<Object>}
   */
  async getEvolutionForPerson(personId) {
    try {
      const data = await imprintRepository.getDatasForEachExamOfPerson(personId);
      return data;
    } catch (error) {
      throw error;
    }
  }
  
}

module.exports = new ImprintService();