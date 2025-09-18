const CorporateProject = require("../models/CorporateProject");

class CorporateProjectRepository {
  async findByOrganization(organizationId) {
    return CorporateProject.find({ corporateId: organizationId }).lean();
  }

  async findOneByOrgAndProject(organizationId, projectId) {
    return CorporateProject.findOne({
      corporateId: organizationId,
      projectId: projectId,
    });
  }

  async createLink(organizationId, projectId, isOwner = true) {
    return CorporateProject.create({
      corporateId: [organizationId],
      projectId: [projectId],
      isOwner,
    });
  }

  async ensureLink(organizationId, projectId) {
    let link = await this.findOneByOrgAndProject(organizationId, projectId);
    if (!link) {
      link = await this.createLink(organizationId, projectId, true);
    }
    return link;
  }
}

module.exports = new CorporateProjectRepository();

