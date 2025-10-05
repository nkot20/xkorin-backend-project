const Program = require("../models/Program");
const User = require("../models/User");
const Usager = require("../models/Usager");
const Project = require("../models/Project");
const ProgramProject = require("../models/ProgramProject");
const Participant = require("../models/Participant");
const CriteriaEligibility = require("../models/CriteriaEligibility");
const PhaseProgram = require("../models/PhaseProgram");
const logger = require("../logger");

class CandidaterRepository {
  /**
   * Find program by ID
   * @param {string} programId - Program ID
   * @returns {Promise<Object>} - Program object
   */
  async findProgramById(programId) {
    return await Program.findById(programId);
  }

  /**
   * Find user by ID
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} - User object
   */
  async findUsagerById(usagerId) {
    return await Usager.findById(usagerId);
  }

  /**
   * Find associated user account
   * @param {Array} userIds - Array of user IDs
   * @returns {Promise<Object>} - User object
   */
  async findUserByIds(userIds) {
    return await User.findOne({ _id: { $in: userIds } });
  }

  /**
   * Find project by ID
   * @param {string} projectId - Project ID
   * @returns {Promise<Object>} - Project object
   */
  async findProjectById(projectId) {
    return await Project.findById(projectId);
  }

  /**
   * Get eligibility criteria for a program
   * @param {string} programId - Program ID
   * @returns {Promise<Array>} - List of eligibility criteria with populated fields
   */
  async findEligibilityCriteria(programId) {
    return await CriteriaEligibility.find({
      programId,
      isActive: true,
    })
      .populate("standardFieldId")
      .populate("optionId");
  }

  /**
   * Find existing participant
   * @param {Object} query - Query object
   * @returns {Promise<Object>} - Participant object
   */
  async findParticipant(query) {
    return await Participant.findOne(query);
  }

  /**
   * Count participants matching criteria
   * @param {Object} query - Query object
   * @returns {Promise<number>} - Count of participants
   */
  async countParticipants(query) {
    return await Participant.countDocuments(query);
  }

  /**
   * Get program phases
   * @param {string} programId - Program ID
   * @returns {Promise<Array>} - List of program phases
   */
  async findProgramPhases(programId) {
    return await PhaseProgram.find({ programId })
      .sort({ order: 1 })
      .populate("phaseId")
      .populate("steps.stepId");
  }

  /**
   * Save participant
   * @param {Object} participantData - Participant data
   * @returns {Promise<Object>} - Saved participant
   */
  async saveParticipant(participantData) {
    return await Participant.create(participantData);
  }

  /**
   * Save program-project relationship
   * @param {Object} programProjectData - Program-project data
   * @returns {Promise<Object>} - Created program-project relationship
   */
  async saveProgramProject(programProjectData) {
    const programProject = new ProgramProject(programProjectData);
    return await programProject.save();
  }

  /**
   * Update program to add user
   * @param {string} programId - Program ID
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} - Updated program
   */
  async updateProgramAddUser(programId, usagerId) {
    return await Program.findByIdAndUpdate(
      programId,
      { $addToSet: { usagers: usagerId } },
      { new: true }
    );
  }

  /**
   * Generic method to find one document in any model
   * @param {string} modelName - Model name (e.g., "ProgramProject")
   * @param {Object} query - Query object
   * @returns {Promise<Object>} - Found document or null
   */
  async findOne(modelName, query) {
    switch (modelName) {
      case "ProgramProject":
        return await ProgramProject.findOne(query);
      case "Participant":
        return await Participant.findOne(query);
      case "Program":
        return await Program.findOne(query);
      case "Project":
        return await Project.findOne(query);
      default:
        logger.error(`Invalid model name: ${modelName}`);
        return null;
    }
  }
}

module.exports = new CandidaterRepository();
