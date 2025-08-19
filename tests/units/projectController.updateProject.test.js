const ProjectController = require("../../controllers/project.controller");
const ProjectService = require("../../services/ProjectService");
const Usager = require("../../models/Usager");
const ProjectNotFoundError = require("../../exceptions/project/ProjectNotFoundError");
const ProjectUnauthorizedUpdateError = require("../../exceptions/project/ProjectUnauthorizedUpdateError");
const ProjectMissingRequiredFieldsError = require("../../exceptions/project/ProjectMissingRequiredFieldsError");
const UsagerNotFoundError = require("../../exceptions/usager/UsagerNotFoundError");
const GeneralInternalServerError = require("../../exceptions/GeneralInternalServerError");
const logger = require("../../logger");

// Mock dependencies
jest.mock("../../services/ProjectService");
jest.mock("../../models/Usager");
jest.mock("../../logger");

describe("ProjectController - updateProject", () => {
  let req, res;

  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();

    // Mock request and response objects
    req = {
      params: { id: "68a4429e58b6198bf2bac890" },
      body: {
        title: "Updated Project Title",
        description: "Updated description"
      },
      user: { id: "679917d59a6df9f8e491f65c" },
      lang: "fr"
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    // Mock logger methods
    logger.error = jest.fn();
    logger.warn = jest.fn();
  });

  describe("Successful project update", () => {
    it("should update project successfully when user is authorized", async () => {
      // Mock data
      const mockUsager = {
        _id: "679917d59a6df9f8e491f65e",
        user_id: ["679917d59a6df9f8e491f65c"]
      };

      const mockProject = {
        _id: "68a4429e58b6198bf2bac890",
        usagerId: "679917d59a6df9f8e491f65e",
        title: "Original Title"
      };

      const mockUpdatedProject = {
        ...mockProject,
        title: "Updated Project Title",
        description: "Updated description",
        updatedAt: new Date()
      };

      // Setup mocks
      Usager.findOne = jest.fn().mockResolvedValue(mockUsager);
      ProjectService.getProjectById = jest.fn().mockResolvedValue(mockProject);
      ProjectService.updateProject = jest.fn().mockResolvedValue(mockUpdatedProject);

      // Execute
      await ProjectController.updateProject(req, res);

      // Assertions
      expect(Usager.findOne).toHaveBeenCalledWith({ user_id: "679917d59a6df9f8e491f65c" });
      expect(ProjectService.getProjectById).toHaveBeenCalledWith("68a4429e58b6198bf2bac890");
      expect(ProjectService.updateProject).toHaveBeenCalledWith(
        "68a4429e58b6198bf2bac890",
        {
          title: "Updated Project Title",
          description: "Updated description",
          usagerId: mockUsager._id
        }
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockUpdatedProject);
    });
  });

  describe("Validation errors", () => {
    it("should return 400 when request body is empty", async () => {
      req.body = {};

      await ProjectController.updateProject(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        code: "PROJECT_MISSING_REQUIRED_FIELDS",
        message: expect.any(String)
      });
    });

    it("should return 404 when project ID is missing", async () => {
      req.params.id = null;

      await ProjectController.updateProject(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        code: "PROJECT_NOT_FOUND",
        message: expect.any(String)
      });
    });

    it("should return 404 when project ID is invalid ObjectId", async () => {
      req.params.id = "invalid-id";

      await ProjectController.updateProject(req, res);

      expect(logger.warn).toHaveBeenCalledWith("Invalid project ID format: invalid-id");
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        code: "PROJECT_NOT_FOUND",
        message: expect.any(String)
      });
    });
  });

  describe("User authentication and authorization", () => {
    it("should return 404 when usager is not found", async () => {
      Usager.findOne = jest.fn().mockResolvedValue(null);

      await ProjectController.updateProject(req, res);

      expect(Usager.findOne).toHaveBeenCalledWith({ user_id: "679917d59a6df9f8e491f65c" });
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        code: "USAGER_NOT_FOUND",
        message: expect.any(String)
      });
    });

    it("should return 401 when user is not authorized to update project", async () => {
      const mockUsager = {
        _id: "679917d59a6df9f8e491f65e",
        user_id: ["679917d59a6df9f8e491f65c"]
      };

      const mockProject = {
        _id: "68a4429e58b6198bf2bac890",
        usagerId: "different-user-id", // Different owner
        title: "Original Title"
      };

      Usager.findOne = jest.fn().mockResolvedValue(mockUsager);
      ProjectService.getProjectById = jest.fn().mockResolvedValue(mockProject);

      await ProjectController.updateProject(req, res);

      expect(logger.warn).toHaveBeenCalledWith(
        `Unauthorized: Usager ${mockUsager._id} attempted to update project ${req.params.id} owned by ${mockProject.usagerId}`
      );
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        code: "PROJECT_UNAUTHORIZED_UPDATE",
        message: expect.any(String)
      });
    });
  });

  describe("Project existence", () => {
    it("should return 404 when project does not exist", async () => {
      const mockUsager = {
        _id: "679917d59a6df9f8e491f65e",
        user_id: ["679917d59a6df9f8e491f65c"]
      };

      Usager.findOne = jest.fn().mockResolvedValue(mockUsager);
      ProjectService.getProjectById = jest.fn().mockRejectedValue(new ProjectNotFoundError());

      await ProjectController.updateProject(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        code: "PROJECT_NOT_FOUND",
        message: expect.any(String)
      });
    });
  });

  describe("Data validation scenarios", () => {
    beforeEach(() => {
      const mockUsager = {
        _id: "679917d59a6df9f8e491f65e",
        user_id: ["679917d59a6df9f8e491f65c"]
      };

      const mockProject = {
        _id: "68a4429e58b6198bf2bac890",
        usagerId: "679917d59a6df9f8e491f65e",
        title: "Original Title"
      };

      Usager.findOne = jest.fn().mockResolvedValue(mockUsager);
      ProjectService.getProjectById = jest.fn().mockResolvedValue(mockProject);
    });

    it("should update only title when only title is provided", async () => {
      req.body = { title: "New Title Only" };

      const mockUpdatedProject = { title: "New Title Only" };
      ProjectService.updateProject = jest.fn().mockResolvedValue(mockUpdatedProject);

      await ProjectController.updateProject(req, res);

      expect(ProjectService.updateProject).toHaveBeenCalledWith(
        "68a4429e58b6198bf2bac890",
        {
          title: "New Title Only",
          usagerId: "679917d59a6df9f8e491f65e"
        }
      );
      expect(res.status).toHaveBeenCalledWith(200);
    });

    it("should update all provided fields", async () => {
      req.body = {
        title: "Complete Update",
        description: "New description",
        financingNeeds: 50000,
        hasBusinessPlan: true,
        marketAvailability: {
          local: true,
          regional: true
        }
      };

      const mockUpdatedProject = { ...req.body };
      ProjectService.updateProject = jest.fn().mockResolvedValue(mockUpdatedProject);

      await ProjectController.updateProject(req, res);

      expect(ProjectService.updateProject).toHaveBeenCalledWith(
        "68a4429e58b6198bf2bac890",
        {
          ...req.body,
          usagerId: "679917d59a6df9f8e491f65e"
        }
      );
      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe("Error handling", () => {
    it("should handle general internal server errors", async () => {
      const mockUsager = {
        _id: "679917d59a6df9f8e491f65e",
        user_id: ["679917d59a6df9f8e491f65c"]
      };

      Usager.findOne = jest.fn().mockResolvedValue(mockUsager);
      ProjectService.getProjectById = jest.fn().mockRejectedValue(new Error("Database error"));

      await ProjectController.updateProject(req, res);

      expect(logger.error).toHaveBeenCalledWith("Error in updateProject controller:", "Database error");
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        code: "GENERAL_INTERNAL_SERVER_ERROR",
        message: expect.any(String)
      });
    });

    it("should handle custom errors properly", async () => {
      const customError = new ProjectUnauthorizedUpdateError();
      
      const mockUsager = {
        _id: "679917d59a6df9f8e491f65e",
        user_id: ["679917d59a6df9f8e491f65c"]
      };

      const mockProject = {
        _id: "68a4429e58b6198bf2bac890",
        usagerId: "different-owner-id",
        title: "Original Title"
      };

      Usager.findOne = jest.fn().mockResolvedValue(mockUsager);
      ProjectService.getProjectById = jest.fn().mockResolvedValue(mockProject);

      await ProjectController.updateProject(req, res);

      expect(res.status).toHaveBeenCalledWith(customError.status);
      expect(res.json).toHaveBeenCalledWith({
        code: customError.code,
        message: customError.getMessage(req.lang)
      });
    });
  });

  describe("Cache invalidation", () => {
    it("should invalidate project cache after successful update", async () => {
      const mockUsager = {
        _id: "679917d59a6df9f8e491f65e",
        user_id: ["679917d59a6df9f8e491f65c"]
      };

      const mockProject = {
        _id: "68a4429e58b6198bf2bac890",
        usagerId: "679917d59a6df9f8e491f65e",
        title: "Original Title"
      };

      const mockUpdatedProject = { ...mockProject, title: "Updated Title" };

      Usager.findOne = jest.fn().mockResolvedValue(mockUsager);
      ProjectService.getProjectById = jest.fn().mockResolvedValue(mockProject);
      ProjectService.updateProject = jest.fn().mockResolvedValue(mockUpdatedProject);

      // Spy on the cache invalidation method
      const invalidateCacheSpy = jest.spyOn(ProjectController, 'invalidateProjectCache');

      await ProjectController.updateProject(req, res);

      expect(invalidateCacheSpy).toHaveBeenCalledWith("68a4429e58b6198bf2bac890");
    });
  });

  describe("Edge cases", () => {
    it("should handle null body gracefully", async () => {
      req.body = null;

      await ProjectController.updateProject(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        code: "PROJECT_MISSING_REQUIRED_FIELDS",
        message: expect.any(String)
      });
    });

    it("should handle undefined user gracefully", async () => {
      req.user = undefined;

      await ProjectController.updateProject(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });

    it("should handle usager with invalid user_id format", async () => {
      req.user.id = "invalid-user-id-format";

      const mockUsager = {
        _id: "679917d59a6df9f8e491f65e",
        user_id: ["invalid-user-id-format"]
      };

      Usager.findOne = jest.fn().mockResolvedValue(mockUsager);

      await ProjectController.updateProject(req, res);

      expect(logger.warn).toHaveBeenCalledWith("Invalid usager ID format: invalid-user-id-format");
    });
  });
});