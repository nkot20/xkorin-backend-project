const ProjectService = require("../../services/ProjectService");
const projectRepository = require("../../repositories/ProjectRepository");
const ProgramProject = require("../../models/ProgramProject");
const ProjectNotFoundError = require("../../exceptions/project/ProjectNotFoundError");
const ProjectCreationFailedError = require("../../exceptions/project/ProjectCreationFailedError");
const ProjectUpdateFailedError = require("../../exceptions/project/ProjectUpdateFailedError");
const ProjectDeleteFailedError = require("../../exceptions/project/ProjectDeleteFailedError");
const CustomError = require("../../exceptions/CustomError");
const logger = require("../../logger");

// Mock dependencies
jest.mock("../../repositories/ProjectRepository");
jest.mock("../../models/ProgramProject");
jest.mock("../../logger");

describe("ProjectService", () => {
  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();
  });

  describe("createProject", () => {
    it("should create a project successfully", async () => {
      // Test data
      const usagerId = "507f1f77bcf86cd799439000";
      const projectData = {
        title: "Test Project",
        description: "Project description",
        activitySector: "507f1f77bcf86cd799439001",
        location: {
          city: ["New York"],
          department: ["Manhattan"],
          region: ["NY"],
          country: ["USA"],
          installationSites: ["Site 1"],
        },
        marketAvailability: {
          local: true,
          departmental: false,
          regional: false,
          national: false,
          international: false,
        },
        hasBusinessPlan: true,
        financingNeeds: 10000,
      };

      const createdProject = {
        _id: "507f1f77bcf86cd799439002",
        usagerId: "507f1f77bcf86cd799439000",
        ...projectData,
      };

      // Configure mock
      projectRepository.create.mockResolvedValue(createdProject);

      // Execute test
      const result = await ProjectService.createProject(usagerId, projectData);

      // Assertions
      expect(projectRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          usagerId,
          ...projectData,
        })
      );
      expect(result).toEqual(createdProject);
    });

    it("should reject with error for invalid activitySector ID", async () => {
      // Test data
      const usagerId = "507f1f77bcf86cd799439000";
      const projectData = {
        title: "Test Project",
        activitySector: "invalid_id",
        description: "Description",
        // Other required fields omitted for brevity
      };

      // Execute and assert
      await expect(
        ProjectService.createProject(usagerId, projectData)
      ).rejects.toThrow(CustomError);
      expect(projectRepository.create).not.toHaveBeenCalled();
    });

    it("should throw ProjectCreationFailedError when creation fails", async () => {
      // Test data
      const usagerId = "507f1f77bcf86cd799439000";
      const projectData = {
        title: "Test Project",
        description: "Project description",
        activitySector: "507f1f77bcf86cd799439001",
        // Other fields omitted for brevity
      };

      // Configure mock to return null (creation failed)
      projectRepository.create.mockResolvedValue(null);

      // Execute and assert
      await expect(
        ProjectService.createProject(usagerId, projectData)
      ).rejects.toThrow(ProjectCreationFailedError);
    });
  });

  describe("getProjectById", () => {
    it("should retrieve a project by ID successfully", async () => {
      // Test data
      const projectId = "507f1f77bcf86cd799439002";
      const project = {
        _id: projectId,
        title: "Test Project",
        usagerId: "507f1f77bcf86cd799439000",
      };

      // Configure mock
      projectRepository.findById.mockResolvedValue(project);

      // Execute test
      const result = await ProjectService.getProjectById(projectId);

      // Assertions
      expect(projectRepository.findById).toHaveBeenCalledWith(projectId);
      expect(result).toEqual(project);
    });

    it("should reject with ProjectNotFoundError if project not found", async () => {
      // Configure mock to return null (project not found)
      projectRepository.findById.mockResolvedValue(null);

      await expect(
        ProjectService.getProjectById("507f1f77bcf86cd799439002")
      ).rejects.toThrow(ProjectNotFoundError);
    });
  });

  describe("getProjectsByUserId", () => {
    it("should retrieve all projects for a user successfully", async () => {
      // Test data
      const userId = "507f1f77bcf86cd799439000";
      const projects = [
        {
          _id: "507f1f77bcf86cd799439002",
          title: "Project 1",
          usagerId: userId,
        },
        {
          _id: "507f1f77bcf86cd799439003",
          title: "Project 2",
          usagerId: userId,
        },
      ];

      // Configure mock
      projectRepository.findByUserId.mockResolvedValue(projects);

      // Execute test
      const result = await ProjectService.getProjectsByUserId(userId);

      // Assertions
      expect(projectRepository.findByUserId).toHaveBeenCalledWith(userId);
      expect(result).toEqual(projects);
    });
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

  describe("updateProject", () => {
    it("should update a project successfully", async () => {
      // Test data
      const projectId = "507f1f77bcf86cd799439002";
      const updateData = { title: "Updated Project" };
      const existingProject = {
        _id: projectId,
        title: "Test Project",
        usagerId: "507f1f77bcf86cd799439000",
      };
      const updatedProject = {
        _id: projectId,
        title: "Updated Project",
        usagerId: "507f1f77bcf86cd799439000",
      };

      // Configure mocks
      projectRepository.findById.mockResolvedValue(existingProject);
      projectRepository.update.mockResolvedValue(updatedProject);

      // Execute test
      const result = await ProjectService.updateProject(projectId, updateData);

      // Assertions
      expect(projectRepository.findById).toHaveBeenCalledWith(projectId);
      expect(projectRepository.update).toHaveBeenCalledWith(
        projectId,
        updateData
      );
      expect(result).toEqual(updatedProject);
    });

    it("should reject with ProjectNotFoundError if project not found", async () => {
      // Configure mock to return null (project not found)
      projectRepository.findById.mockResolvedValue(null);

      await expect(
        ProjectService.updateProject("507f1f77bcf86cd799439002", {})
      ).rejects.toThrow(ProjectNotFoundError);
      expect(projectRepository.update).not.toHaveBeenCalled();
    });

    it("should throw ProjectUpdateFailedError when update fails", async () => {
      // Test data
      const projectId = "507f1f77bcf86cd799439002";
      const updateData = { title: "Updated Project" };

      // Configure mocks
      projectRepository.findById.mockResolvedValue({ _id: projectId });
      projectRepository.update.mockResolvedValue(null);

      // Execute and assert
      await expect(
        ProjectService.updateProject(projectId, updateData)
      ).rejects.toThrow(ProjectUpdateFailedError);
    });
  });

  describe("deleteProject", () => {
    it("should delete a project and its ProgramProject relationships successfully", async () => {
      // Test data
      const projectId = "507f1f77bcf86cd799439002";
      const existingProject = {
        _id: projectId,
        title: "Test Project",
      };

      // Configure mocks
      projectRepository.findById.mockResolvedValue(existingProject);
      ProgramProject.deleteMany.mockResolvedValue({ deletedCount: 2 });
      projectRepository.delete.mockResolvedValue({ success: true });

      // Execute test
      const result = await ProjectService.deleteProject(projectId);

      // Assertions
      expect(projectRepository.findById).toHaveBeenCalledWith(projectId);
      expect(ProgramProject.deleteMany).toHaveBeenCalledWith({ projectId: projectId });
      expect(projectRepository.delete).toHaveBeenCalledWith(projectId);
      expect(result).toEqual({
        success: true,
        message: "Project deleted successfully",
      });
    });

    it("should delete project successfully even when no ProgramProject relationships exist", async () => {
      // Test data
      const projectId = "507f1f77bcf86cd799439003";
      const existingProject = {
        _id: projectId,
        title: "Test Project Without Programs",
      };

      // Configure mocks
      projectRepository.findById.mockResolvedValue(existingProject);
      ProgramProject.deleteMany.mockResolvedValue({ deletedCount: 0 });
      projectRepository.delete.mockResolvedValue({ success: true });

      // Execute test
      const result = await ProjectService.deleteProject(projectId);

      // Assertions
      expect(projectRepository.findById).toHaveBeenCalledWith(projectId);
      expect(ProgramProject.deleteMany).toHaveBeenCalledWith({ projectId: projectId });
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

      // Configure mocks
      projectRepository.findById.mockResolvedValue({ _id: projectId });
      ProgramProject.deleteMany.mockResolvedValue({ deletedCount: 1 });
      projectRepository.delete.mockResolvedValue(null);

      // Execute and assert
      await expect(ProjectService.deleteProject(projectId)).rejects.toThrow(
        ProjectDeleteFailedError
      );
      
      // Verify ProgramProject deletion was attempted
      expect(ProgramProject.deleteMany).toHaveBeenCalledWith({ projectId: projectId });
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
