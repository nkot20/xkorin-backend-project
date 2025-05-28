// @ts-nocheck
const ProgramProject = require("../models/ProgramProject");
const mongoose = require("mongoose");

/**
 * Repository class for ProgramProject model
 * Handles database operations for program-project relationships
 */
class ProgramProjectRepository {
  /**
   * Create a new program-project relationship
   * @param {Object} payload - ProgramProject data
   * @returns {Promise<Object>} Created ProgramProject
   */
  async create(payload) {
    return await ProgramProject.create(payload);
  }

  /**
   * Find ProgramProject by ID
   * @param {string} id - ProgramProject ID
   * @returns {Promise<Object>} ProgramProject data
   */
  async findById(id) {
    return await ProgramProject.findById(id).exec();
  }

  /**
   * Find ProgramProject by program and project IDs
   * @param {string} programId - Program ID
   * @param {string} projectId - Project ID
   * @returns {Promise<Object>} ProgramProject data
   */
  async findByProgramAndProject(programId, projectId) {
    return await ProgramProject.findOne({
      programId,
      projectId,
    }).exec();
  }

  /**
   * Find all ProgramProjects by program ID
   * @param {string} programId - Program ID
   * @returns {Promise<Array>} List of ProgramProjects
   */
  async findByProgramId(programId) {
    return await ProgramProject.find({ programId }).exec();
  }

  /**
   * Find all ProgramProjects by project ID
   * @param {string} projectId - Project ID
   * @returns {Promise<Array>} List of ProgramProjects
   */
  async findByProjectId(projectId) {
    return await ProgramProject.find({ projectId }).exec();
  }

  /**
   * Get all ProgramProjects
   * @param {Object} query - Query parameters
   * @returns {Promise<Array>} List of ProgramProjects
   */
  async findAll(query = {}) {
    return await ProgramProject.find(query).exec();
  }

  /**
   * Update ProgramProject by ID
   * @param {string} id - ProgramProject ID
   * @param {Object} data - Updated ProgramProject data
   * @returns {Promise<Object>} Updated ProgramProject
   */
  async update(id, data) {
    return await ProgramProject.findByIdAndUpdate(id, data, {
      new: true,
    }).exec();
  }

  /**
   * Update ProgramProject by program and project IDs
   * @param {string} programId - Program ID
   * @param {string} projectId - Project ID
   * @param {Object} data - Updated ProgramProject data
   * @returns {Promise<Object>} Updated ProgramProject
   */
  async updateByProgramAndProject(programId, projectId, data) {
    return await ProgramProject.findOneAndUpdate(
      { programId, projectId },
      data,
      { new: true }
    ).exec();
  }

  /**
   * Delete ProgramProject by ID
   * @param {string} id - ProgramProject ID
   * @returns {Promise<Object>} Deleted ProgramProject
   */
  async delete(id) {
    return await ProgramProject.findByIdAndDelete(id).exec();
  }

  /**
   * Find ProgramProjects with pagination
   * @param {Object} query - Query parameters
   * @param {number} page - Page number
   * @param {number} limit - Items per page
   * @returns {Promise<Object>} Paginated ProgramProjects
   */
  async findWithPagination(query = {}, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const total = await ProgramProject.countDocuments(query);
    const data = await ProgramProject.find(query)
      .skip(skip)
      .limit(limit)
      .exec();

    return {
      data,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Update phase status by program and project IDs
   * @param {string} programId - Program ID
   * @param {string} projectId - Project ID
   * @param {string} phaseId - Phase ID
   * @param {string} status - Phase status
   * @returns {Promise<Object>} Updated ProgramProject
   */
  async updatePhaseStatus(programId, projectId, phaseId, status) {
    return await ProgramProject.findOneAndUpdate(
      {
        programId,
        projectId,
        "phases_status.phaseId": phaseId,
      },
      {
        $set: { "phases_status.$.status": status },
      },
      { new: true }
    ).exec();
  }

  /**
   * Update step status within a phase
   * @param {string} programId - Program ID
   * @param {string} projectId - Project ID
   * @param {string} phaseId - Phase ID
   * @param {string} stepId - Step ID
   * @param {string} status - Step status
   * @returns {Promise<Object>} Updated ProgramProject
   */
  async updateStepStatus(programId, projectId, phaseId, stepId, status) {
    return await ProgramProject.findOneAndUpdate(
      {
        programId,
        projectId,
        "phases_status.phaseId": phaseId,
        "phases_status.steps.stepId": stepId,
      },
      {
        $set: { "phases_status.$[phase].steps.$[step].status": status },
      },
      {
        arrayFilters: [{ "phase.phaseId": phaseId }, { "step.stepId": stepId }],
        new: true,
      }
    ).exec();
  }

  /**
   * Add a phase status to a ProgramProject
   * @param {string} programId - Program ID
   * @param {string} projectId - Project ID
   * @param {Object} phaseStatus - Phase status data
   * @returns {Promise<Object>} Updated ProgramProject
   */
  async addPhaseStatus(programId, projectId, phaseStatus) {
    return await ProgramProject.findOneAndUpdate(
      { programId, projectId },
      { $push: { phases_status: phaseStatus } },
      { new: true }
    ).exec();
  }

  /**
   * Find ProgramProjects with population of related fields
   * @param {Object} query - Query parameters
   * @param {String|Array} populate - Fields to populate
   * @returns {Promise<Array>} ProgramProjects with populated fields
   */
  async findWithPopulate(query = {}, populate) {
    return await ProgramProject.find(query).populate(populate).exec();
  }

  /**
   * Update index scores for a ProgramProject
   * @param {string} id - ProgramProject ID
   * @param {string} indexType - Type of index (initialIndex, auditedIndex, lastIndex)
   * @param {Object} indexData - Index data containing examId and score
   * @returns {Promise<Object>} Updated ProgramProject
   */
  async updateIndex(id, indexType, indexData) {
    const update = {};
    update[indexType] = indexData;

    return await ProgramProject.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true }
    ).exec();
  }

  /**
   * Find all ProgramProjects by multiple project IDs
   * @param {Array<string>} projectIds - Array of project IDs
   * @returns {Promise<Array>} List of ProgramProjects
   */
  async findByProjectIds(projectIds) {
    return await ProgramProject.find({
      projectId: { $in: projectIds },
    }).exec();
  }

  /**
   * Find all ProgramProjects by program ID and multiple project IDs
   * @param {string} programId - Program ID
   * @param {Array<string>} projectIds - Array of project IDs
   * @returns {Promise<Array>} List of ProgramProjects
   */
  async findByProgramIdAndProjectIds(programId, projectIds) {
    return await ProgramProject.find({
      programId,
      projectId: { $in: projectIds },
    }).exec();
  }
}

module.exports = new ProgramProjectRepository();
