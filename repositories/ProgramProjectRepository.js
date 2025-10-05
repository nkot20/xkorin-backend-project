const ProgramProject = require("../models/ProgramProject");

class ProgramProjectRepository {
  async findByProjectIds(projectIds) {
    return ProgramProject.find({ projectId: { $in: projectIds } }).lean();
  }

  async findByProjectId(projectId) {
    if (!projectId) {
      return [];
    }

    return ProgramProject.find({ projectId }).lean();
  }

  async findByProjectIdsWithDetails(projectIds) {
    return ProgramProject.find({ projectId: { $in: projectIds } })
      .populate({ path: "programId", select: "name acronym logoProgram institutionId" })
      .populate({ path: "projectId", select: "title createdAt financingNeeds" });
  }
}

module.exports = new ProgramProjectRepository();
