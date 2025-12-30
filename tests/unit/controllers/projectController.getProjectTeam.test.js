const ProjectController = require("../../../controllers/project.controller");
const CorporateProject = require("../../../models/CorporateProject");
const httpMocks = require("node-mocks-http");
const InvalidProjectIdError = require("../../../exceptions/project/InvalidProjectIdError");
const ProjectTeamNotFoundError = require("../../../exceptions/project/ProjectTeamNotFoundError");
const ProjectTeamFetchFailedError = require("../../../exceptions/project/ProjectTeamFetchFailedError");
const mongoose = require("mongoose");

// Mock the models
jest.mock("../../../models/CorporateProject");
jest.mock("../../../logger", () => ({
  error: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn(),
}));

// Helper to create a proper mock chain
const createMockChain = (finalValue) => {
  const mockLean = jest.fn().mockResolvedValue(finalValue);
  const mockPopulate = jest.fn().mockReturnValue({
    populate: jest.fn().mockReturnValue({ lean: mockLean }),
  });
  return { populate: mockPopulate, lean: mockLean };
};

describe("ProjectController.getProjectTeam", () => {
  let req, res;

  beforeEach(() => {
    req = httpMocks.createRequest({
      method: "GET",
      url: "/project/:projectId/team",
      params: { projectId: "507f1f77bcf86cd799439011" },
      lang: "en",
    });
    res = httpMocks.createResponse();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("Success Cases", () => {
    it("should return project team members successfully with status 200", async () => {
      const mockCorporateProjects = [
        {
          _id: "cp1",
          projectId: "507f1f77bcf86cd799439011",
          isOwner: true,
          userOrganisationId: [
            {
              _id: "uo1",
              role: "admin",
              function: "Promoteur",
              user_id: {
                _id: "user1",
                name: "John Doe",
                email: "john@example.com",
                type: "company",
                status: "Active",
                isValided: true,
                keycloakId: "kc1",
              },
              organisation_id: {
                _id: "org1",
                legalName: "My Company",
                commercialName: "My Company Ltd",
                email: "contact@company.com",
              },
            },
          ],
        },
        {
          _id: "cp2",
          projectId: "507f1f77bcf86cd799439011",
          isOwner: false,
          userOrganisationId: [
            {
              _id: "uo2",
              role: "member",
              function: "Membre",
              user_id: {
                _id: "user2",
                name: "Jane Smith",
                email: "jane@example.com",
                type: "company",
                status: "Active",
                isValided: true,
                keycloakId: "kc2",
              },
              organisation_id: {
                _id: "org1",
                legalName: "My Company",
                commercialName: "My Company Ltd",
                email: "contact@company.com",
              },
            },
          ],
        },
      ];

      // Mock the find chain
      CorporateProject.find = jest
        .fn()
        .mockReturnValue(createMockChain(mockCorporateProjects));

      await ProjectController.getProjectTeam(req, res);

      expect(CorporateProject.find).toHaveBeenCalledWith({
        projectId: "507f1f77bcf86cd799439011",
      });
      expect(res.statusCode).toBe(200);

      const data = res._getJSONData();
      expect(data.success).toBe(true);
      expect(data.data.projectId).toBe("507f1f77bcf86cd799439011");
      expect(data.data.totalMembers).toBe(2);
      expect(data.data.members).toHaveLength(2);

      // Verify first member (owner)
      expect(data.data.members[0]).toMatchObject({
        userId: "user1",
        name: "John Doe",
        email: "john@example.com",
        isOwner: true,
        role: "admin",
        function: "Promoteur",
      });

      // Verify second member (not owner)
      expect(data.data.members[1]).toMatchObject({
        userId: "user2",
        name: "Jane Smith",
        email: "jane@example.com",
        isOwner: false,
        role: "member",
        function: "Membre",
      });
    });

    it("should handle single userOrganisationId (not array)", async () => {
      const mockCorporateProjects = [
        {
          _id: "cp1",
          projectId: "507f1f77bcf86cd799439011",
          isOwner: true,
          userOrganisationId: {
            _id: "uo1",
            role: "admin",
            function: "Promoteur",
            user_id: {
              _id: "user1",
              name: "John Doe",
              email: "john@example.com",
              type: "company",
              status: "Active",
              isValided: true,
            },
            organisation_id: {
              _id: "org1",
              legalName: "My Company",
            },
          },
        },
      ];

      CorporateProject.find = jest
        .fn()
        .mockReturnValue(createMockChain(mockCorporateProjects));

      await ProjectController.getProjectTeam(req, res);

      expect(res.statusCode).toBe(200);
      const data = res._getJSONData();
      expect(data.data.totalMembers).toBe(1);
    });
  });

  describe("Error Cases - Validation", () => {
    it("should return 400 for invalid project ID format", async () => {
      req.params.projectId = "invalid-id";

      await ProjectController.getProjectTeam(req, res);

      expect(res.statusCode).toBe(400);
      const data = res._getJSONData();
      expect(data.code).toBe("INVALID_PROJECT_ID");
      expect(data.message).toBeDefined();
    });

    it("should throw InvalidProjectIdError for non-ObjectId format", async () => {
      req.params.projectId = "12345";

      await ProjectController.getProjectTeam(req, res);

      expect(res.statusCode).toBe(400);
      const data = res._getJSONData();
      expect(data.code).toBe("INVALID_PROJECT_ID");
    });
  });

  describe("Error Cases - Not Found", () => {
    it("should return 404 when no team members found", async () => {
      CorporateProject.find = jest.fn().mockReturnValue(createMockChain([]));

      await ProjectController.getProjectTeam(req, res);

      expect(res.statusCode).toBe(404);
      const data = res._getJSONData();
      expect(data.code).toBe("PROJECT_TEAM_NOT_FOUND");
      expect(data.message).toBeDefined();
    });

    it("should return 404 when corporateProjects is null", async () => {
      CorporateProject.find = jest.fn().mockReturnValue(createMockChain(null));

      await ProjectController.getProjectTeam(req, res);

      expect(res.statusCode).toBe(404);
      const data = res._getJSONData();
      expect(data.code).toBe("PROJECT_TEAM_NOT_FOUND");
    });
  });

  describe("Error Cases - Database Errors", () => {
    it("should return 500 when database query fails", async () => {
      const dbError = new Error("Database connection failed");

      const mockLean = jest.fn().mockRejectedValue(dbError);
      const mockPopulate = jest.fn().mockReturnValue({
        populate: jest.fn().mockReturnValue({ lean: mockLean }),
      });

      CorporateProject.find = jest.fn().mockReturnValue({
        populate: mockPopulate,
      });

      await ProjectController.getProjectTeam(req, res);

      expect(res.statusCode).toBe(500);
      const data = res._getJSONData();
      expect(data.code).toBe("PROJECT_TEAM_FETCH_FAILED");
    });

    it("should handle unexpected errors gracefully", async () => {
      const mockLean = jest
        .fn()
        .mockRejectedValue(new Error("Unexpected error"));
      const mockPopulate = jest.fn().mockReturnValue({
        populate: jest.fn().mockReturnValue({ lean: mockLean }),
      });

      CorporateProject.find = jest.fn().mockReturnValue({
        populate: mockPopulate,
      });

      await ProjectController.getProjectTeam(req, res);

      expect(res.statusCode).toBe(500);
      const data = res._getJSONData();
      expect(data.code).toBe("PROJECT_TEAM_FETCH_FAILED");
    });
  });

  describe("Data Formatting", () => {
    it("should handle members without organization names", async () => {
      const mockCorporateProjects = [
        {
          _id: "cp1",
          projectId: "507f1f77bcf86cd799439011",
          isOwner: true,
          userOrganisationId: [
            {
              _id: "uo1",
              role: "admin",
              function: "Promoteur",
              user_id: {
                _id: "user1",
                name: "John Doe",
                email: "john@example.com",
                type: "company",
                status: "Active",
                isValided: true,
              },
              organisation_id: {
                _id: "org1",
                // No legalName or commercialName
              },
            },
          ],
        },
      ];

      CorporateProject.find = jest
        .fn()
        .mockReturnValue(createMockChain(mockCorporateProjects));

      await ProjectController.getProjectTeam(req, res);

      expect(res.statusCode).toBe(200);
      const data = res._getJSONData();
      expect(data.data.members[0].organizationName).toBeUndefined();
    });

    it("should skip members without user_id", async () => {
      const mockCorporateProjects = [
        {
          _id: "cp1",
          projectId: "507f1f77bcf86cd799439011",
          isOwner: true,
          userOrganisationId: [
            {
              _id: "uo1",
              role: "admin",
              // No user_id
            },
          ],
        },
      ];

      CorporateProject.find = jest
        .fn()
        .mockReturnValue(createMockChain(mockCorporateProjects));

      await ProjectController.getProjectTeam(req, res);

      expect(res.statusCode).toBe(200);
      const data = res._getJSONData();
      expect(data.data.totalMembers).toBe(0);
      expect(data.data.members).toHaveLength(0);
    });
  });

  describe("Localization", () => {
    it("should return error message in French when lang is 'fr'", async () => {
      req.lang = "fr";
      req.params.projectId = "invalid-id";

      await ProjectController.getProjectTeam(req, res);

      expect(res.statusCode).toBe(400);
      const data = res._getJSONData();
      expect(data.code).toBe("INVALID_PROJECT_ID");
      expect(data.message).toBeDefined();
    });
  });

  describe("Multiple Members per Organization", () => {
    it("should handle multiple members from same userOrganisation", async () => {
      const mockCorporateProjects = [
        {
          _id: "cp1",
          projectId: "507f1f77bcf86cd799439011",
          isOwner: true,
          userOrganisationId: [
            {
              _id: "uo1",
              role: "admin",
              function: "Promoteur",
              user_id: {
                _id: "user1",
                name: "John Doe",
                email: "john@example.com",
                type: "company",
                status: "Active",
                isValided: true,
              },
              organisation_id: {
                _id: "org1",
                legalName: "My Company",
              },
            },
            {
              _id: "uo2",
              role: "member",
              function: "Membre",
              user_id: {
                _id: "user2",
                name: "Jane Smith",
                email: "jane@example.com",
                type: "company",
                status: "Active",
                isValided: true,
              },
              organisation_id: {
                _id: "org1",
                legalName: "My Company",
              },
            },
          ],
        },
      ];

      CorporateProject.find = jest
        .fn()
        .mockReturnValue(createMockChain(mockCorporateProjects));

      await ProjectController.getProjectTeam(req, res);

      expect(res.statusCode).toBe(200);
      const data = res._getJSONData();
      expect(data.data.totalMembers).toBe(2);
    });
  });
});
