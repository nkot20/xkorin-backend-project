/**
 * Comprehensive stakeholder roles and sub-roles management
 * This defines the hierarchy and permissions for program stakeholders
 */

// Main stakeholder roles
const StakeholderRoles = Object.freeze({
  COORDINATOR: "coordinator",
  PARTICIPANT: "participant",
  EVALUATOR: "evaluator",
  ADMIN: "admin",
  JURY: "jury",
  SUPERVISOR: "supervisor",
  OBSERVER: "observer",
});

// Sub-roles for each main role
const StakeholderSubRoles = Object.freeze({
  // Coordinator sub-roles
  COORDINATOR: {
    PROGRAM_MANAGER: "program_manager",
    TECHNICAL_COORDINATOR: "technical_coordinator",
    COMMUNICATION_MANAGER: "communication_manager",
    PROJECT_LEAD: "project_lead",
  },

  // Participant sub-roles
  PARTICIPANT: {
    INDIVIDUAL: "individual",
    TEAM_LEADER: "team_leader",
    TEAM_MEMBER: "team_member",
    MENTOR: "mentor",
    BENEFICIARY: "beneficiary",
  },

  // Evaluator sub-roles
  EVALUATOR: {
    TECHNICAL_EVALUATOR: "technical_evaluator",
    BUSINESS_EVALUATOR: "business_evaluator",
    IMPACT_EVALUATOR: "impact_evaluator",
    FINANCIAL_EVALUATOR: "financial_evaluator",
    EXTERNAL_EVALUATOR: "external_evaluator",
  },

  // Admin sub-roles
  ADMIN: {
    SUPER_ADMIN: "super_admin",
    PROGRAM_ADMIN: "program_admin",
    USER_ADMIN: "user_admin",
    CONTENT_ADMIN: "content_admin",
  },

  // Jury sub-roles (from existing Jury model)
  JURY: {
    PRESIDENT: "president",
    REPORTER: "reporter",
    EVALUATOR: "evaluator",
    EXPERT: "expert",
    EXTERNAL_MEMBER: "external_member",
  },

  // Supervisor sub-roles
  SUPERVISOR: {
    SENIOR_SUPERVISOR: "senior_supervisor",
    TECHNICAL_SUPERVISOR: "technical_supervisor",
    ACADEMIC_SUPERVISOR: "academic_supervisor",
    INDUSTRY_SUPERVISOR: "industry_supervisor",
  },

  // Observer sub-roles
  OBSERVER: {
    STAKEHOLDER_OBSERVER: "stakeholder_observer",
    MEDIA_OBSERVER: "media_observer",
    ACADEMIC_OBSERVER: "academic_observer",
    GOVERNMENT_OBSERVER: "government_observer",
  },
});

// Permissions for each role and sub-role
const StakeholderPermissions = Object.freeze({
  // Coordinator permissions
  [StakeholderRoles.COORDINATOR]: {
    canManageProgram: true,
    canViewAllProjects: true,
    canEditProgramDetails: true,
    canManageParticipants: true,
    canViewReports: true,
    canExportData: true,
    canManageTimeline: true,
    canSendNotifications: true,
  },

  // Participant permissions
  [StakeholderRoles.PARTICIPANT]: {
    canSubmitProject: true,
    canEditOwnProject: true,
    canViewOwnProject: true,
    canCommunicateWithJury: false,
    canViewResults: true,
    canUploadDocuments: true,
  },

  // Evaluator permissions
  [StakeholderRoles.EVALUATOR]: {
    canEvaluateProjects: true,
    canViewAllProjects: true,
    canSubmitScores: true,
    canAddComments: true,
    canViewEvaluationCriteria: true,
    canExportEvaluations: true,
  },

  // Admin permissions
  [StakeholderRoles.ADMIN]: {
    canManageUsers: true,
    canManagePrograms: true,
    canViewSystemLogs: true,
    canConfigureSystem: true,
    canManageRoles: true,
    canBackupData: true,
    canViewAnalytics: true,
  },

  // Jury permissions
  [StakeholderRoles.JURY]: {
    canEvaluateProjects: true,
    canViewAllProjects: true,
    canSubmitFinalScores: true,
    canMakeDecisions: true,
    canAccessDeliberations: true,
    canSignReports: true,
  },

  // Supervisor permissions
  [StakeholderRoles.SUPERVISOR]: {
    canSuperviseProjects: true,
    canProvideGuidance: true,
    canViewProgress: true,
    canValidateDeliverables: true,
    canAccessReports: true,
  },

  // Observer permissions
  [StakeholderRoles.OBSERVER]: {
    canViewProgram: true,
    canViewPublicResults: true,
    canReceiveNotifications: false,
    canExportPublicData: false,
  },
});

// Sub-role specific permissions (extend main role permissions)
const SubRolePermissions = Object.freeze({
  // Jury sub-role permissions
  [StakeholderSubRoles.JURY.PRESIDENT]: {
    canChairMeetings: true,
    canMakeFinalDecisions: true,
    canSignOfficialDocuments: true,
    canOverrideDecisions: true,
  },

  [StakeholderSubRoles.JURY.REPORTER]: {
    canWriteReports: true,
    canCompileEvaluations: true,
    canPresentFindings: true,
    canDraftRecommendations: true,
  },

  [StakeholderSubRoles.JURY.EVALUATOR]: {
    canEvaluateSpecificCriteria: true,
    canProvideDetailedFeedback: true,
    canParticipateInDeliberations: true,
  },

  // Coordinator sub-role permissions
  [StakeholderSubRoles.COORDINATOR.PROGRAM_MANAGER]: {
    canManageBudget: true,
    canApproveChanges: true,
    canManageTimeline: true,
  },

  [StakeholderSubRoles.COORDINATOR.TECHNICAL_COORDINATOR]: {
    canManageTechnicalAspects: true,
    canValidateTechnicalDeliverables: true,
    canProvideTechnicalSupport: true,
  },

  // Evaluator sub-role permissions
  [StakeholderSubRoles.EVALUATOR.TECHNICAL_EVALUATOR]: {
    canEvaluateTechnicalAspects: true,
    canValidateTechnicalSolutions: true,
  },

  [StakeholderSubRoles.EVALUATOR.BUSINESS_EVALUATOR]: {
    canEvaluateBusinessModel: true,
    canAssessMarketPotential: true,
  },

  [StakeholderSubRoles.EVALUATOR.FINANCIAL_EVALUATOR]: {
    canEvaluateFinancials: true,
    canAssessBudget: true,
    canValidateFinancialProjections: true,
  },
});

// Role hierarchy (higher number = higher authority)
const RoleHierarchy = Object.freeze({
  [StakeholderRoles.OBSERVER]: 1,
  [StakeholderRoles.PARTICIPANT]: 2,
  [StakeholderRoles.EVALUATOR]: 3,
  [StakeholderRoles.JURY]: 4,
  [StakeholderRoles.SUPERVISOR]: 5,
  [StakeholderRoles.COORDINATOR]: 6,
  [StakeholderRoles.ADMIN]: 7,
});

// Utility functions
const StakeholderUtils = {
  /**
   * Get all available sub-roles for a main role
   * @param {string} mainRole
   * @returns {Object} Object of sub-roles
   */
  getSubRoles(mainRole) {
    return StakeholderSubRoles[mainRole?.toUpperCase()] || {};
  },

  /**
   * Get all available sub-roles as flat array for a main role
   * @param {string} mainRole
   * @returns {Array} Array of sub-role values
   */
  getSubRolesList(mainRole) {
    const subRoles = this.getSubRoles(mainRole);
    return Object.values(subRoles);
  },

  /**
   * Get permissions for a role and sub-role combination
   * @param {string} mainRole
   * @param {string} subRole
   * @returns {Object} Combined permissions
   */
  getPermissions(mainRole, subRole = null) {
    const mainPermissions = StakeholderPermissions[mainRole] || {};

    if (subRole) {
      const subPermissions = SubRolePermissions[subRole] || {};
      return { ...mainPermissions, ...subPermissions };
    }

    return mainPermissions;
  },

  /**
   * Check if a role has higher authority than another
   * @param {string} role1
   * @param {string} role2
   * @returns {boolean}
   */
  hasHigherAuthority(role1, role2) {
    const level1 = RoleHierarchy[role1] || 0;
    const level2 = RoleHierarchy[role2] || 0;
    return level1 > level2;
  },

  /**
   * Validate role and sub-role combination
   * @param {string} mainRole
   * @param {string} subRole
   * @returns {boolean}
   */
  isValidRoleCombination(mainRole, subRole) {
    if (!subRole) return true; // Sub-role is optional

    const availableSubRoles = this.getSubRoles(mainRole);
    return Object.values(availableSubRoles).includes(subRole);
  },

  /**
   * Get all valid main roles
   * @returns {Array}
   */
  getAllRoles() {
    return Object.values(StakeholderRoles);
  },

  /**
   * Get display name for role combination
   * @param {string} mainRole
   * @param {string} subRole
   * @returns {string}
   */
  getDisplayName(mainRole, subRole = null) {
    const roleName =
      mainRole.charAt(0).toUpperCase() + mainRole.slice(1).toLowerCase();

    if (subRole) {
      const subRoleName = subRole
        .split("_")
        .map(
          (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        )
        .join(" ");
      return `${roleName} - ${subRoleName}`;
    }

    return roleName;
  },

  /**
   * Check if a user has a specific permission
   * @param {string} mainRole
   * @param {string} subRole
   * @param {string} permission
   * @returns {boolean}
   */
  hasPermission(mainRole, subRole, permission) {
    const permissions = this.getPermissions(mainRole, subRole);
    return permissions[permission] === true;
  },

  /**
   * Get role priority for sorting/display purposes
   * @param {string} mainRole
   * @param {string} subRole
   * @returns {number}
   */
  getRolePriority(mainRole, subRole = null) {
    const basePriority = RoleHierarchy[mainRole] || 0;

    // Add sub-role specific priority modifiers
    if (subRole) {
      const subRoleModifiers = {
        [StakeholderSubRoles.JURY.PRESIDENT]: 10,
        [StakeholderSubRoles.JURY.REPORTER]: 8,
        [StakeholderSubRoles.COORDINATOR.PROGRAM_MANAGER]: 10,
        [StakeholderSubRoles.ADMIN.SUPER_ADMIN]: 10,
      };

      return basePriority * 10 + (subRoleModifiers[subRole] || 0);
    }

    return basePriority * 10;
  },
};

module.exports = {
  StakeholderRoles,
  StakeholderSubRoles,
  StakeholderPermissions,
  SubRolePermissions,
  RoleHierarchy,
  StakeholderUtils,
};
