const DashboardInstitutionService = require("../../services/DashboardInstitutionService");
const UserOrganisation = require("../../models/UserOrganisation");
const CorporateProject = require("../../models/CorporateProject");
const ProgramProject = require("../../models/ProgramProject");
const Exam = require("../../models/Exam");
const Program = require("../../models/Program");
const Participant = require("../../models/Participant");
const ProgramStep = require("../../models/ProgramStep");
const { ProgIntActors } = require("../../models/Prog_Int_Actors");
const ImprintRepository = require("../../repositories/ImprintRepository");
const Phase = require("../../models/Phase");

// Mock dependencies
jest.mock("../../models/UserOrganisation");
jest.mock("../../models/CorporateProject");
jest.mock("../../models/ProgramProject");
jest.mock("../../models/Exam");
jest.mock("../../models/Program");
jest.mock("../../models/Participant");
jest.mock("../../models/ProgramStep");
jest.mock("../../models/Prog_Int_Actors");
jest.mock("../../repositories/ImprintRepository");
// Additional mocks for models used by the service
jest.mock("../../models/Phase");
jest.mock("../../models/Step");
jest.mock("../../models/PhaseProgram");
jest.mock("../../models/Institution");
jest.mock("../../models/Organization");
jest.mock("../../models/Resources");
jest.mock("../../models/User");

/**
 * Helper function to create chained populate mock for UserOrganisation
 * Handles: findById().populate('user_id').populate('organisation_id')
 */
const createUserOrgFindByIdMock = (mockUserOrg) => {
  return jest.fn().mockReturnValue({
    populate: jest.fn().mockReturnValue({
      populate: jest.fn().mockResolvedValue(mockUserOrg)
    })
  });
};

/**
 * Helper function to create chained mock for ProgIntActors.find().populate()
 */
const createProgIntActorsFindMock = (mockActors) => {
  return jest.fn().mockReturnValue({
    populate: jest.fn().mockResolvedValue(mockActors)
  });
};

/**
 * Helper function to create chained populate mock for ProgramStep
 * Handles: find().populate({ path: 'step', populate: { ... } })
 */
const createProgramStepFindMock = (mockSteps) => {
  return jest.fn().mockReturnValue({
    populate: jest.fn().mockResolvedValue(mockSteps)
  });
};

/**
 * Helper function to create chained mock for Participant
 * Handles: find().lean()
 */
const createParticipantFindMock = (mockParticipants) => {
  return jest.fn().mockReturnValue({
    lean: jest.fn().mockResolvedValue(mockParticipants)
  });
};

describe("DashboardInstitutionService - Modified Routes Tests", () => {
  const mockUserOrganisationId = "507f1f77bcf86cd799439011";
  const mockProgramId = "507f1f77bcf86cd799439012";
  const mockProjectId = "507f1f77bcf86cd799439013";
  const mockCorporateProjectId = "507f1f77bcf86cd799439014";
  const mockExamId = "507f1f77bcf86cd799439015";

  // Default mock user organisation
  const mockUserOrg = {
    _id: mockUserOrganisationId,
    user_id: { type: "institution", _id: "user123" },
    organisation_id: { _id: "org123", legalName: "Test Institution" },
  };

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock mongoose ObjectId validation
    const mongoose = require('mongoose');
    jest.spyOn(mongoose.Types.ObjectId, 'isValid').mockReturnValue(true);
  });

  describe("getAverageImprintScore", () => {
    it("should calculate average imprint score using CorporateProject → Exam flow", async () => {
      // Mock UserOrganisation with populate chain
      UserOrganisation.findById = createUserOrgFindByIdMock(mockUserOrg);

      // Mock ProgIntActors
      const mockProgIntActors = [
        {
          UserOrganisationId: mockUserOrganisationId,
          ProgramId: { _id: mockProgramId, name: "Test Program" },
          status: "active",
        },
      ];
      ProgIntActors.find = createProgIntActorsFindMock(mockProgIntActors);

      // Mock ProgramProject
      ProgramProject.find = jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue([
          { _id: "pp1", programId: mockProgramId, projectId: mockProjectId },
        ]),
      });

      // Mock CorporateProject
      CorporateProject.find = jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue([
          { _id: mockCorporateProjectId, projectId: [mockProjectId] },
        ]),
      });

      // Mock Exam
      Exam.find = jest.fn().mockResolvedValue([
        { _id: mockExamId, corporateProjectId: mockCorporateProjectId, status: "completed" },
      ]);

      // Mock ImprintRepository
      ImprintRepository.getCciAndImprints = jest.fn().mockResolvedValue({
        imprints: {
          imprint1: { score: 85, category: "Innovation" },
          imprint2: { score: 90, category: "Sustainability" },
        },
      });

      const result = await DashboardInstitutionService.getAverageImprintScore(mockUserOrganisationId);

      // Assertions
      expect(UserOrganisation.findById).toHaveBeenCalledWith(mockUserOrganisationId);
      expect(CorporateProject.find).toHaveBeenCalled();
      expect(Exam.find).toHaveBeenCalledWith({
        corporateProjectId: { $in: [mockCorporateProjectId] },
        status: "completed",
      });
      expect(result).toHaveProperty("averageScore");
      expect(result).toHaveProperty("totalExams");
      expect(result).toHaveProperty("radarChart");
      expect(result.totalExams).toBe(1);
    });

    it("should return empty data when no programs found", async () => {
      UserOrganisation.findById = createUserOrgFindByIdMock(mockUserOrg);

      ProgIntActors.find = createProgIntActorsFindMock([]);

      const result = await DashboardInstitutionService.getAverageImprintScore(mockUserOrganisationId);

      expect(result.averageScore).toBe(0);
      expect(result.totalExams).toBe(0);
      expect(result.totalPrograms).toBe(0);
    });
  });

  describe("getAverageInstitutionIndex", () => {
    it("should calculate average index using ProgramProject indices and CorporateProject fallback", async () => {
      UserOrganisation.findById = createUserOrgFindByIdMock(mockUserOrg);

      ProgIntActors.find = createProgIntActorsFindMock([
        { ProgramId: { _id: mockProgramId } },
      ]);

      // Mock ProgramProject with initialIndex
      ProgramProject.find = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          lean: jest.fn().mockResolvedValue([
            {
              programId: mockProgramId,
              projectId: mockProjectId,
              initialIndex: { examId: mockExamId, score: 850 },
            },
          ]),
        }),
      });

      ImprintRepository.determineGlobalIndexCategory = jest.fn().mockReturnValue({
        name: "Gold",
        min: 800,
        max: 900,
      });

      const result = await DashboardInstitutionService.getAverageInstitutionIndex(mockUserOrganisationId);

      expect(result).toHaveProperty("averageIndex");
      expect(result).toHaveProperty("category");
      expect(result).toHaveProperty("counts");
      expect(result.institutionName).toBe("Test Institution");
      expect(result.counts.projectsWithIndex).toBe(1);
    });
  });

  describe("getProgramsList", () => {
    it("should return programs sorted by creation date (newest first)", async () => {
      UserOrganisation.findById = createUserOrgFindByIdMock(mockUserOrg);

      const now = new Date();
      const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      const mockPrograms = [
        { _id: "prog1", name: "Old Program", createdAt: yesterday, status: "active" },
        { _id: "prog2", name: "New Program", createdAt: now, status: "active" },
      ];

      ProgIntActors.find = jest.fn().mockReturnValue({
        populate: jest.fn().mockResolvedValue([
          { ProgramId: mockPrograms[0] },
          { ProgramId: mockPrograms[1] },
        ]),
      });

      Participant.find = jest.fn().mockResolvedValue([]);

      // Mock ProgramStep.findOne for getCurrentStep
      ProgramStep.findOne = jest.fn().mockReturnValue({
        populate: jest.fn().mockResolvedValue(null)
      });

      // Mock ProgramProject for budget calculation
      ProgramProject.find = jest.fn().mockResolvedValue([]);

      const result = await DashboardInstitutionService.getProgramsList(mockUserOrganisationId);

      // Verify that programs are sorted by descending date
      expect(result).toBeInstanceOf(Array);
      expect(result.length).toBe(2);
      expect(new Date(result[0].createdAt).getTime()).toBeGreaterThanOrEqual(
        new Date(result[1].createdAt).getTime()
      );
    });
  });

  describe("getLeaveNoOneBehindAnalysis", () => {
    it("should use correct ProgramStep statuses (in progress, completed)", async () => {
      UserOrganisation.findById = createUserOrgFindByIdMock(mockUserOrg);

      ProgIntActors.find = createProgIntActorsFindMock([
        { ProgramId: { _id: mockProgramId } },
      ]);

      // Mock Phase.findOne for each phase
      Phase.findOne = jest.fn().mockResolvedValue({ _id: "phase1", name: "Phase 1", number: 1 });

      // Mock ProgramStep.find with populate chain
      ProgramStep.find = jest.fn().mockReturnValue({
        populate: jest.fn().mockResolvedValue([
          {
            programId: mockProgramId,
            statut: "in progress",
            step: { phaseId: { number: 1 } },
          },
        ]),
      });

      Participant.find = jest.fn().mockResolvedValue([
        { status: "approved" },
        { status: "rejected" },
      ]);

      const result = await DashboardInstitutionService.getLeaveNoOneBehindAnalysis(mockUserOrganisationId);

      // Verify that ProgramStep.find was called with correct statuses
      expect(ProgramStep.find).toHaveBeenCalledWith({
        programId: mockProgramId,
        statut: { $in: ["in progress", "completed"] },
      });

      expect(result).toHaveProperty("phases");
      expect(result).toHaveProperty("summary");
    });
  });

  describe("getDashboardOverview", () => {
    it("should use correct ProgramStep statuses for completion calculation", async () => {
      UserOrganisation.findById = createUserOrgFindByIdMock(mockUserOrg);

      ProgIntActors.find = createProgIntActorsFindMock([
        { ProgramId: { _id: mockProgramId, name: "Test Program" } },
      ]);

      ProgramStep.find = createProgramStepFindMock([
        { statut: "completed", step: { name: "Step 1" } },
        { statut: "in progress", step: { name: "Step 2" } },
        { statut: "pending", step: { name: "Step 3" } },
      ]);

      // Mock Participant.find().lean()
      Participant.find = createParticipantFindMock([]);

      const result = await DashboardInstitutionService.getDashboardOverview(mockUserOrganisationId);

      // Verify that ProgramStep.find uses correct statuses
      expect(ProgramStep.find).toHaveBeenCalledWith({
        programId: mockProgramId,
        statut: { $in: ["pending", "in progress", "completed"] },
      });

      expect(result).toHaveProperty("programCompletionScore");
      // Note: actual properties are participantsAllPrograms and programmesKnow
      expect(result).toHaveProperty("participantsAllPrograms");
      expect(result).toHaveProperty("programmesKnow");
    });
  });

});
