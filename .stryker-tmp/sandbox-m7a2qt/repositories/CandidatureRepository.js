// @ts-nocheck
const Program = require("../models/Program");
const Usager = require("../models/Usager");
const Project = require("../models/Project");
const User = require("../models/User");
const ProgramProject = require("../models/ProgramProject");
const Participant = require("../models/Participant");
const logger = require("../logger");

class CandidatureRepository {
  /**
   * Check if user exists
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} - User object
   */
  async findUsagerById(usagerId) {
    return await Usager.findById(usagerId);
  }

  /**
   * Get user information from usager
   * @param {Object} usager - Usager object
   * @returns {Promise<Object>} - User object
   */
  async getUserFromUsager(usager) {
    return await User.findOne({ _id: { $in: usager.user_id } });
  }

  /**
   * Find all projects for a user
   * @param {string} usagerId - User ID
   * @returns {Promise<Array>} - List of projects
   */
  async findProjectsByUsagerId(usagerId) {
    return await Project.find({ usagerId });
  }

  /**
   * Find all program-project relationships for a list of project IDs
   * @param {Array} projectIds - List of project IDs
   * @returns {Promise<Array>} - List of program-project relationships
   */
  async findProgramProjectsByProjectIds(projectIds) {
    return await ProgramProject.find({
      projectId: { $in: projectIds },
    }).populate({
      path: "programId",
      select: "name acronym status startDate endDate",
      model: Program,
    });
  }

  /**
   * Find participant for a program and user
   * @param {Object} query - Query object
   * @returns {Promise<Object>} - Participant object
   */
  async findParticipant(query) {
    return await Participant.findOne(query);
  }
}

module.exports = new CandidatureRepository();
