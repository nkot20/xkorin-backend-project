// @ts-nocheck
const Project = require("../models/Project");
const mongoose = require("mongoose");

/**
 * Repository class for Project model
 * Handles database operations for projects
 */
class ProjectRepository {
  /**
   * Create a new project
   * @param {Object} payload - Project data
   * @returns {Promise<Object>} Created project
   */
  async create(payload) {
    return await Project.create(payload);
  }

  /**
   * Find project by ID
   * @param {string} id - Project ID
   * @returns {Promise<Object>} Project data
   */
  async findById(id) {
    return await Project.findById(id).exec();
  }

  /**
   * Find projects by user ID
   * @param {string} userId - User ID
   * @returns {Promise<Array>} List of user's projects
   */
  async findByUsagerId(usagerId) {
    return await Project.find({ usagerId: usagerId }).exec();
  }

  /**
   * Find projects with activity sector
   * @param {string} activitySectorId - Activity sector ID
   * @returns {Promise<Array>} Projects in the specified sector
   */
  async findByActivitySector(activitySectorId) {
    return await Project.find({ activitySector: activitySectorId }).exec();
  }

  /**
   * Get all projects
   * @param {Object} query - Query parameters
   * @returns {Promise<Array>} List of projects
   */
  async findAll(query = {}) {
    return await Project.find(query).exec();
  }

  /**
   * Update project by ID
   * @param {string} id - Project ID
   * @param {Object} data - Updated project data
   * @returns {Promise<Object>} Updated project
   */
  async update(id, data) {
    return await Project.findByIdAndUpdate(id, data, { new: true }).exec();
  }

  /**
   * Delete project by ID
   * @param {string} id - Project ID
   * @returns {Promise<Object>} Deleted project
   */
  async delete(id) {
    return await Project.findByIdAndDelete(id).exec();
  }

  /**
   * Find projects with pagination
   * @param {Object} query - Query parameters
   * @param {number} page - Page number
   * @param {number} limit - Items per page
   * @returns {Promise<Object>} Paginated projects
   */
  async findWithPagination(query = {}, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const total = await Project.countDocuments(query);
    const data = await Project.find(query).skip(skip).limit(limit).exec();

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
   * Find projects with specific criteria
   * @param {Object} criteria - Search criteria
   * @returns {Promise<Array>} Projects matching criteria
   */
  async findByCustomQuery(criteria) {
    return await Project.find(criteria).exec();
  }

  /**
   * Run an aggregation pipeline on projects
   * @param {Array} pipeline - MongoDB aggregation pipeline
   * @returns {Promise<Array>} Aggregation results
   */
  async aggregate(pipeline) {
    return await Project.aggregate(pipeline);
  }

  /**
   * Find projects with population of related fields
   * @param {Object} query - Query parameters
   * @param {String|Array} populate - Fields to populate
   * @returns {Promise<Array>} Projects with populated fields
   */
  async findWithPopulate(query = {}, populate) {
    return await Project.find(query).populate(populate).exec();
  }
}

module.exports = new ProjectRepository();
