// @ts-nocheck
const PrecomputedImprint = require('../models/PrecomputedImprint');

class PrecomputedImprintRepository {
  
  /**
   * Finds a precomputed imprint by examId and imprintId.
   * @param {string} examId - The exam ID.
   * @param {string} imprintId - The imprint ID.
   * @returns {Promise<Object|null>} The precomputed imprint if found, otherwise null.
   */
  async findByExamAndImprint(examId, imprintId) {
    return PrecomputedImprint.findOne({ examId, imprintId }).lean();
  }

  /**
   * Saves a new precomputed imprint score.
   * @param {string} examId - The exam ID.
   * @param {string} imprintId - The imprint ID.
   * @param {number} score - The computed score.
   * @returns {Promise<Object>} The saved precomputed imprint object.
   */
  async save(examId, imprintId, score) {
    return PrecomputedImprint.create({
      examId,
      imprintId,
      score,
      computedAt: new Date()
    });
  }

  /**
   * Deletes all precomputed imprints for a given exam.
   * Useful when recalculating scores.
   * @param {string} examId - The exam ID.
   * @returns {Promise<Object>} Deletion result.
   */
  async deleteByExamId(examId) {
    return PrecomputedImprint.deleteMany({ examId });
  }

  /**
   * Deletes all precomputed imprints for a given imprint.
   * Useful when recalculating or removing an imprint.
   * @param {string} imprintId - The imprint ID.
   * @returns {Promise<Object>} Deletion result.
   */
  async deleteByImprintId(imprintId) {
    return PrecomputedImprint.deleteMany({ imprintId });
  }
}

module.exports = new PrecomputedImprintRepository();
