const ProjectService = require("../../services/ProjectService.js");
const projectRepository = require("../../repositories/ProjectRepository");
const usagerRepository = require("../../repositories/UsagerRepository");
const ProgramProject = require("../../models/ProgramProject");
const CorporateProject = require("../../models/CorporateProject");
const Exam = require("../../models/Exam");
const ProjectNotFoundError = require("../../exceptions/project/ProjectNotFoundError");
const ProjectCreationFailedError = require("../../exceptions/project/ProjectCreationFailedError");
const ProjectUpdateFailedError = require("../../exceptions/project/ProjectUpdateFailedError");
const ProjectDeleteFailedError = require("../../exceptions/project/ProjectDeleteFailedError");
const CustomError = require("../../exceptions/CustomError");
const logger = require("../../logger");

// Mock dependencies
jest.mock("../../repositories/ProjectRepository");
jest.mock("../../repositories/UsagerRepository");
jest.mock("../../models/ProgramProject");
jest.mock("../../models/CorporateProject");
jest.mock("../../models/Exam");
jest.mock("../../logger");

describe("ProjectService", () => {
  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();

    // Setup default mocks for Mongoose models that may not be auto-mocked correctly
    if (!Exam.deleteMany) {
      Exam.deleteMany = jest.fn();
    }
    if (!ProgramProject.deleteMany) {
      ProgramProject.deleteMany = jest.fn();
    }
    if (!CorporateProject.deleteMany) {
      CorporateProject.deleteMany = jest.fn();
    }
    if (!CorporateProject.find) {
      CorporateProject.find = jest.fn();
    }
  });


  describe("getProjectsByActivitySector", () => {
    it("should retrieve all projects by activity sector successfully", async () => {
      // Test data
      const sectorId = "507f1f77bcf86cd799439001";
      const projects = [
        {
          _id: "507f1f77bcf86cd799439002",
          title: "Project 1",
          activitySector: sectorId,
        },
        {
          _id: "507f1f77bcf86cd799439003",
          title: "Project 2",
          activitySector: sectorId,
        },
      ];

      // Configure mock
      projectRepository.findByActivitySector.mockResolvedValue(projects);

      // Execute test
      const result = await ProjectService.getProjectsByActivitySector(sectorId);

      // Assertions
      expect(projectRepository.findByActivitySector).toHaveBeenCalledWith(
        sectorId
      );
      expect(result).toEqual(projects);
    });
  });

  describe("getAllProjects", () => {
    it("should retrieve all projects with filters and pagination successfully", async () => {
      // Test data
      const filters = { activitySector: "507f1f77bcf86cd799439001" };
      const page = 1;
      const limit = 10;
      const paginatedProjects = {
        data: [
          { _id: "507f1f77bcf86cd799439002", title: "Project 1" },
          { _id: "507f1f77bcf86cd799439003", title: "Project 2" },
        ],
        pagination: {
          total: 2,
          page: 1,
          limit: 10,
          pages: 1,
        },
      };

      // Configure mock
      projectRepository.findWithPagination.mockResolvedValue(paginatedProjects);

      // Execute test
      const result = await ProjectService.getAllProjects(filters, page, limit);

      // Assertions
      expect(projectRepository.findWithPagination).toHaveBeenCalledWith(
        filters,
        page,
        limit
      );
      expect(result).toEqual(paginatedProjects);
    });
  });

  describe("deleteProject", () => {
    it("should delete a project and its ProgramProject, CorporateProject and Exams successfully", async () => {
      // Test data
      const projectId = "507f1f77bcf86cd799439002";
      const existingProject = {
        _id: projectId,
        title: "Test Project",
      };
      const corporateProjects = [
        { _id: "cp1", projectId: projectId },
        { _id: "cp2", projectId: projectId },
        { _id: "cp3", projectId: projectId }
      ];

      // Configure mocks
      projectRepository.findById.mockResolvedValue(existingProject);
      ProgramProject.deleteMany.mockResolvedValue({ deletedCount: 2 });

      // Mock the chain find().lean()
      const leanMock = jest.fn().mockResolvedValue(corporateProjects);
      CorporateProject.find.mockReturnValue({ lean: leanMock });

      Exam.deleteMany.mockResolvedValue({ deletedCount: 5 });
      CorporateProject.deleteMany.mockResolvedValue({ deletedCount: 3 });
      projectRepository.delete.mockResolvedValue({ success: true });

      // Execute test
      const result = await ProjectService.deleteProject(projectId);

      // Assertions
      expect(projectRepository.findById).toHaveBeenCalledWith(projectId);
      expect(ProgramProject.deleteMany).toHaveBeenCalledWith({ projectId: projectId });
      expect(CorporateProject.find).toHaveBeenCalledWith({ projectId: projectId });
      expect(Exam.deleteMany).toHaveBeenCalledWith({
        corporateProjectId: { $in: ["cp1", "cp2", "cp3"] }
      });
      expect(CorporateProject.deleteMany).toHaveBeenCalledWith({ projectId: projectId });
      expect(projectRepository.delete).toHaveBeenCalledWith(projectId);
      expect(result).toEqual({
        success: true,
        message: "Project deleted successfully",
      });
    });

    it("should delete project successfully even when no ProgramProject or CorporateProject relationships exist", async () => {
      // Test data
      const projectId = "507f1f77bcf86cd799439003";
      const existingProject = {
        _id: projectId,
        title: "Test Project Without Programs",
      };

      // Configure mocks
      projectRepository.findById.mockResolvedValue(existingProject);
      ProgramProject.deleteMany.mockResolvedValue({ deletedCount: 0 });

      // Mock the chain find().lean()
      const leanMock = jest.fn().mockResolvedValue([]);
      CorporateProject.find.mockReturnValue({ lean: leanMock });

      CorporateProject.deleteMany.mockResolvedValue({ deletedCount: 0 });
      projectRepository.delete.mockResolvedValue({ success: true });

      // Execute test
      const result = await ProjectService.deleteProject(projectId);

      // Assertions
      expect(projectRepository.findById).toHaveBeenCalledWith(projectId);
      expect(ProgramProject.deleteMany).toHaveBeenCalledWith({ projectId: projectId });
      expect(CorporateProject.find).toHaveBeenCalledWith({ projectId: projectId });
      expect(Exam.deleteMany).not.toHaveBeenCalled(); // No CorporateProjects, so no Exams to delete
      expect(CorporateProject.deleteMany).toHaveBeenCalledWith({ projectId: projectId });
      expect(projectRepository.delete).toHaveBeenCalledWith(projectId);
      expect(result).toEqual({
        success: true,
        message: "Project deleted successfully",
      });
    });

    it("should reject with ProjectNotFoundError if project not found", async () => {
      // Configure mock to return null (project not found)
      projectRepository.findById.mockResolvedValue(null);

      await expect(
        ProjectService.deleteProject("507f1f77bcf86cd799439002")
      ).rejects.toThrow(ProjectNotFoundError);
      expect(projectRepository.delete).not.toHaveBeenCalled();
    });

    it("should throw ProjectDeleteFailedError when deletion fails", async () => {
      // Test data
      const projectId = "507f1f77bcf86cd799439002";
      const corporateProjects = [{ _id: "cp1", projectId: projectId }];

      // Configure mocks
      projectRepository.findById.mockResolvedValue({ _id: projectId });
      ProgramProject.deleteMany.mockResolvedValue({ deletedCount: 1 });

      // Mock the chain find().lean()
      const leanMock = jest.fn().mockResolvedValue(corporateProjects);
      CorporateProject.find.mockReturnValue({ lean: leanMock });

      Exam.deleteMany.mockResolvedValue({ deletedCount: 2 });
      CorporateProject.deleteMany.mockResolvedValue({ deletedCount: 2 });
      projectRepository.delete.mockResolvedValue(null);

      // Execute and assert
      await expect(ProjectService.deleteProject(projectId)).rejects.toThrow(
        ProjectDeleteFailedError
      );

      // Verify ProgramProject, Exam and CorporateProject deletion was attempted
      expect(ProgramProject.deleteMany).toHaveBeenCalledWith({ projectId: projectId });
      expect(CorporateProject.find).toHaveBeenCalledWith({ projectId: projectId });
      expect(Exam.deleteMany).toHaveBeenCalledWith({ corporateProjectId: { $in: ["cp1"] } });
      expect(CorporateProject.deleteMany).toHaveBeenCalledWith({ projectId: projectId });
    });

    it("should handle ProgramProject deletion error and still throw ProjectDeleteFailedError", async () => {
      // Test data
      const projectId = "507f1f77bcf86cd799439004";
      const existingProject = {
        _id: projectId,
        title: "Test Project",
      };

      // Configure mocks - ProgramProject deletion fails
      projectRepository.findById.mockResolvedValue(existingProject);
      ProgramProject.deleteMany.mockRejectedValue(new Error("Database error"));

      // Execute and assert
      await expect(ProjectService.deleteProject(projectId)).rejects.toThrow(
        ProjectDeleteFailedError
      );

      // Verify ProgramProject deletion was attempted
      expect(ProgramProject.deleteMany).toHaveBeenCalledWith({ projectId: projectId });
      // Project deletion should not be called due to error
      expect(projectRepository.delete).not.toHaveBeenCalled();
    });

    it("should handle CorporateProject deletion error and still throw ProjectDeleteFailedError", async () => {
      // Test data
      const projectId = "507f1f77bcf86cd799439005";
      const existingProject = {
        _id: projectId,
        title: "Test Project with Corporate",
      };

      // Configure mocks - ProgramProject succeeds but CorporateProject deletion fails
      projectRepository.findById.mockResolvedValue(existingProject);
      ProgramProject.deleteMany.mockResolvedValue({ deletedCount: 1 });

      // Mock the chain find().lean()
      const leanMock = jest.fn().mockResolvedValue([{ _id: "cp1", projectId: projectId }]);
      CorporateProject.find.mockReturnValue({ lean: leanMock });

      Exam.deleteMany.mockResolvedValue({ deletedCount: 1 });
      CorporateProject.deleteMany.mockRejectedValue(new Error("Database error during CorporateProject deletion"));

      // Execute and assert
      await expect(ProjectService.deleteProject(projectId)).rejects.toThrow(
        ProjectDeleteFailedError
      );

      // Verify both deletion attempts were made
      expect(ProgramProject.deleteMany).toHaveBeenCalledWith({ projectId: projectId });
      expect(CorporateProject.deleteMany).toHaveBeenCalledWith({ projectId: projectId });
      // Project deletion should not be called due to error
      expect(projectRepository.delete).not.toHaveBeenCalled();
    });

    it("should delete project with only CorporateProject relationships (no ProgramProject)", async () => {
      // Test data
      const projectId = "507f1f77bcf86cd799439006";
      const existingProject = {
        _id: projectId,
        title: "Corporate Only Project",
      };
      const corporateProjects = [
        { _id: "cp1", projectId: projectId },
        { _id: "cp2", projectId: projectId },
        { _id: "cp3", projectId: projectId },
        { _id: "cp4", projectId: projectId },
        { _id: "cp5", projectId: projectId }
      ];

      // Configure mocks - No ProgramProject but has CorporateProject
      projectRepository.findById.mockResolvedValue(existingProject);
      ProgramProject.deleteMany.mockResolvedValue({ deletedCount: 0 });

      // Mock the chain find().lean()
      const leanMock = jest.fn().mockResolvedValue(corporateProjects);
      CorporateProject.find.mockReturnValue({ lean: leanMock });

      Exam.deleteMany.mockResolvedValue({ deletedCount: 8 });
      CorporateProject.deleteMany.mockResolvedValue({ deletedCount: 5 });
      projectRepository.delete.mockResolvedValue({ success: true });

      // Execute test
      const result = await ProjectService.deleteProject(projectId);

      // Assertions
      expect(projectRepository.findById).toHaveBeenCalledWith(projectId);
      expect(ProgramProject.deleteMany).toHaveBeenCalledWith({ projectId: projectId });
      expect(CorporateProject.find).toHaveBeenCalledWith({ projectId: projectId });
      expect(Exam.deleteMany).toHaveBeenCalledWith({
        corporateProjectId: { $in: ["cp1", "cp2", "cp3", "cp4", "cp5"] }
      });
      expect(CorporateProject.deleteMany).toHaveBeenCalledWith({ projectId: projectId });
      expect(projectRepository.delete).toHaveBeenCalledWith(projectId);
      expect(result).toEqual({
        success: true,
        message: "Project deleted successfully",
      });
      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining("Deleted 8 Exams")
      );
      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining("Deleted 5 CorporateProject relationships")
      );
    });
  });

  describe("getProjectWithDetails", () => {
    it("should retrieve project with details successfully", async () => {
      // Test data
      const projectId = "507f1f77bcf86cd799439002";
      const fields = ["activitySector"];
      const projectWithDetails = {
        _id: projectId,
        title: "Test Project",
        activitySector: {
          _id: "507f1f77bcf86cd799439001",
          name: "Technology",
        },
      };

      // Configure mock
      projectRepository.findWithPopulate.mockResolvedValue([
        projectWithDetails,
      ]);

      // Execute test
      const result = await ProjectService.getProjectWithDetails(
        projectId,
        fields
      );

      // Assertions
      expect(projectRepository.findWithPopulate).toHaveBeenCalledWith(
        { _id: projectId },
        fields
      );
      expect(result).toEqual(projectWithDetails);
    });

    it("should reject with ProjectNotFoundError if project not found", async () => {
      // Configure mock to return empty array (project not found)
      projectRepository.findWithPopulate.mockResolvedValue([]);

      await expect(
        ProjectService.getProjectWithDetails("507f1f77bcf86cd799439002")
      ).rejects.toThrow(ProjectNotFoundError);
    });
  });
});
