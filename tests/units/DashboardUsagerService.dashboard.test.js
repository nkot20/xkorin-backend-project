const DashboardUsagerService = require("../../services/DashboardUsagerService");
const UserOrganisation = require("../../models/UserOrganisation");
const CorporateProject = require("../../models/CorporateProject");
const ProgramProject = require("../../models/ProgramProject");
const ProgramProjectStep = require("../../models/ProgramProjectStep");
const Exam = require("../../models/Exam");
const Participant = require("../../models/Participant");
const Step = require("../../models/Step");

// Mock dependencies
jest.mock("../../models/UserOrganisation");
jest.mock("../../models/CorporateProject");
jest.mock("../../models/ProgramProject");
jest.mock("../../models/ProgramProjectStep");
jest.mock("../../models/Exam");
jest.mock("../../models/Participant");
jest.mock("../../models/Step");

describe("DashboardUsagerService - Dashboard Stats Tests", () => {
  const mockUserOrganisationId = "507f1f77bcf86cd799439011";
  const mockProjectId1 = "507f1f77bcf86cd799439012";
  const mockProjectId2 = "507f1f77bcf86cd799439013";
  const mockCorporateProjectId = "507f1f77bcf86cd799439014";

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock mongoose ObjectId validation
    const mongoose = require('mongoose');
    jest.spyOn(mongoose.Types.ObjectId, 'isValid').mockReturnValue(true);
  });

  describe("getDashboardStats - myProjects.total", () => {
    it("should count all projects correctly when CorporateProject.projectId is an array", async () => {
      // Mock UserOrganisation
      const mockUserOrg = {
        _id: mockUserOrganisationId,
        user_id: {
          _id: "user123",
          type: "company",
          email: "test@example.com",
        },
      };

      UserOrganisation.findById = jest.fn().mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockUserOrg),
      });

      // Mock CorporateProject with projectId as array
      const mockCorporateProjects = [
        {
          _id: mockCorporateProjectId,
          userOrganisationId: [mockUserOrganisationId],
          projectId: [
            { _id: mockProjectId1, title: "Project 1" },
            { _id: mockProjectId2, title: "Project 2" },
          ],
        },
      ];

      CorporateProject.find = jest.fn().mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockCorporateProjects),
      });

      // Mock Exam
      Exam.distinct = jest.fn().mockResolvedValue([mockCorporateProjectId]);
      Exam.countDocuments = jest.fn().mockResolvedValue(2);

      // Mock Participant
      Participant.find = jest.fn().mockResolvedValue([]);

      // Mock ProgramService
      const ProgramService = require("../../services/ProgramService");
      ProgramService.getOpenPrograms = jest.fn().mockResolvedValue([]);

      const result = await DashboardUsagerService.getDashboardStats(mockUserOrganisationId);

      // Assertions
      expect(result.myProjects.total).toBe(2); // ✅ 2 projects, not 1 CorporateProject
      expect(result.myProjects.evaluated).toBeGreaterThanOrEqual(0);
      expect(result.myProjects.totalEvaluations).toBeGreaterThanOrEqual(0);
    });

    it("should handle multiple CorporateProjects with overlapping projects (deduplication)", async () => {
      const mockUserOrg = {
        _id: mockUserOrganisationId,
        user_id: {
          _id: "user123",
          type: "company",
          email: "test@example.com",
        },
      };

      UserOrganisation.findById = jest.fn().mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockUserOrg),
      });

      // 2 CorporateProjects with same project (should be counted once)
      const mockCorporateProjects = [
        {
          _id: "cp1",
          projectId: [{ _id: mockProjectId1, title: "Project 1" }],
        },
        {
          _id: "cp2",
          projectId: [
            { _id: mockProjectId1, title: "Project 1" }, // ✅ Duplicate
            { _id: mockProjectId2, title: "Project 2" },
          ],
        },
      ];

      CorporateProject.find = jest.fn().mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockCorporateProjects),
      });

      Exam.distinct = jest.fn().mockResolvedValue([]);
      Exam.countDocuments = jest.fn().mockResolvedValue(0);
      Participant.find = jest.fn().mockResolvedValue([]);

      const ProgramService = require("../../services/ProgramService");
      ProgramService.getOpenPrograms = jest.fn().mockResolvedValue([]);

      const result = await DashboardUsagerService.getDashboardStats(mockUserOrganisationId);

      // Project mockProjectId1 appears twice but should be counted once
      expect(result.myProjects.total).toBe(2); // ✅ Deduplication works
    });

    it("should count evaluated projects correctly", async () => {
      const mockUserOrg = {
        _id: mockUserOrganisationId,
        user_id: {
          _id: "user123",
          type: "company",
          email: "test@example.com",
        },
      };

      UserOrganisation.findById = jest.fn().mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockUserOrg),
      });

      const mockCorporateProjects = [
        {
          _id: "cp1",
          projectId: [{ _id: mockProjectId1 }],
        },
        {
          _id: "cp2",
          projectId: [{ _id: mockProjectId2 }],
        },
      ];

      CorporateProject.find = jest.fn().mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockCorporateProjects),
      });

      // Only cp1 has exams
      Exam.distinct = jest.fn().mockResolvedValue(["cp1"]);
      Exam.countDocuments = jest.fn().mockResolvedValue(3);
      Participant.find = jest.fn().mockResolvedValue([]);

      const ProgramService = require("../../services/ProgramService");
      ProgramService.getOpenPrograms = jest.fn().mockResolvedValue([]);

      const result = await DashboardUsagerService.getDashboardStats(mockUserOrganisationId);

      expect(result.myProjects.total).toBe(2);
      expect(result.myProjects.evaluated).toBe(1); // ✅ Only cp1 (1 project)
      expect(result.myProjects.totalEvaluations).toBe(3);
    });
  });

});
