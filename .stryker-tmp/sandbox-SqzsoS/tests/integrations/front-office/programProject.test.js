// @ts-nocheck
const request = require("supertest");
const express = require("express");
const programProjectRoutes = require("../../../routes/front-office/ProgramProject");
const ProgramProjectService = require("../../../services/ProgramProjectService");
const authMiddleware = require("../../../middlewares/authenticate.middleware");

jest.mock("../../../services/ProgramProjectService");
jest.mock("../../../middlewares/authenticate.middleware", () => ({
  authenticate: jest.fn((req, res, next) => {
    const authHeader = req.headers["authorization"];
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).send({ message: "Authorization required" });
    }
    req.user = { id: "user123" };
    next();
  }),
}));

const app = express();
app.use(express.json());
app.use("/program-projects", programProjectRoutes);

describe("GET /program-projects/project-results/:projectId/:usagerId", () => {
  let token;

  beforeEach(() => {
    token = "Bearer mockToken";
    jest.clearAllMocks();
  });

  it("should return project results successfully", async () => {
    const projectId = "project123";
    const usagerId = "user123";
    const programId = "program123";

    const mockProgramProject = {
      initialIndex: { score: 2900 },
      auditedIndex: { score: 2800 },
      lastIndex: { score: 2300 },
      updatedAt: "2025-12-10T00:00:00.000Z",
    };

    ProgramProjectService.getProgramProjectByProgramAndProject.mockResolvedValue(
      mockProgramProject
    );

    const response = await request(app)
      .get(
        `/program-projects/project-results/${projectId}/${usagerId}?programId=${programId}`
      )
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      program: programId,
      initIndex: 2900,
      firstAuditedIndex: 2800,
      lastAuditedIndex: 2300,
      lastModificationDate: mockProgramProject.updatedAt,
    });
  });

  it("should return 400 if required parameters are missing", async () => {
    const projectId = "project123";
    const usagerId = "user123";

    const response = await request(app)
      .get(`/program-projects/project-results/${projectId}/${usagerId}`)
      .set("Authorization", token);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty(
      "message",
      "Project ID, User ID and Program ID are required"
    );
  });

  it("should return 401 if no token is provided", async () => {
    const projectId = "project123";
    const usagerId = "user123";
    const programId = "program123";

    const response = await request(app).get(
      `/program-projects/project-results/${projectId}/${usagerId}?programId=${programId}`
    );

    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty("message", "Authorization required");
  });

  it("should return 404 if program project is not found", async () => {
    const projectId = "project123";
    const usagerId = "user123";
    const programId = "program123";

    ProgramProjectService.getProgramProjectByProgramAndProject.mockResolvedValue(
      null
    );

    const response = await request(app)
      .get(
        `/program-projects/project-results/${projectId}/${usagerId}?programId=${programId}`
      )
      .set("Authorization", token);

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty(
      "message",
      "Program project not found"
    );
  });
});

describe("GET /program-projects/usagers/:usagerId/details", () => {
  let token;

  beforeEach(() => {
    token = "Bearer mockToken";
    jest.clearAllMocks();
  });

  it("should return program projects with details successfully", async () => {
    const usagerId = "user123";

    const mockProjects = [
      {
        _id: "project123",
        title: "Project 1",
        description: "Description 1",
        usagerId,
      },
      {
        _id: "project456",
        title: "Project 2",
        description: "Description 2",
        usagerId,
      },
    ];

    const mockProgramProjects = [
      {
        _id: "programProject123",
        programId: "program123",
        projectId: "project123",
        initialIndex: { score: 2900 },
        auditedIndex: { score: 2800 },
        lastIndex: { score: 2300 },
        updatedAt: "2025-12-10T00:00:00.000Z",
      },
      {
        _id: "programProject456",
        programId: "program456",
        projectId: "project456",
        initialIndex: { score: 2900 },
        auditedIndex: null,
        lastIndex: null,
        updatedAt: "2025-01-17T00:00:00.000Z",
      },
    ];

    const mockPrograms = [
      {
        _id: "program123",
        name: "Program 1",
        acronym: "P1",
        aim: "Development",
      },
      { _id: "program456", name: "Program 2", acronym: "P2", aim: "Research" },
    ];

    const expectedResponse = [
      {
        programProject: mockProgramProjects[0],
        program: {
          _id: mockPrograms[0]._id,
          name: mockPrograms[0].name,
          acronym: mockPrograms[0].acronym,
          aim: mockPrograms[0].aim,
        },
        project: {
          _id: mockProjects[0]._id,
          title: mockProjects[0].title,
          description: mockProjects[0].description,
        },
        initIndex: 2900,
        firstAuditedIndex: 2800,
        lastAuditedIndex: 2300,
        lastModificationDate: mockProgramProjects[0].updatedAt,
      },
      {
        programProject: mockProgramProjects[1],
        program: {
          _id: mockPrograms[1]._id,
          name: mockPrograms[1].name,
          acronym: mockPrograms[1].acronym,
          aim: mockPrograms[1].aim,
        },
        project: {
          _id: mockProjects[1]._id,
          title: mockProjects[1].title,
          description: mockProjects[1].description,
        },
        initIndex: 2900,
        firstAuditedIndex: null,
        lastAuditedIndex: null,
        lastModificationDate: mockProgramProjects[1].updatedAt,
      },
    ];

    // Setup mocks
    const ProjectService = require("../../../services/ProjectService");
    const ProgramService = require("../../../services/ProgramService");

    jest.mock("../../../services/ProjectService", () => ({
      getProjectsByUsagerId: jest.fn(),
    }));

    jest.mock("../../../services/ProgramService", () => ({
      getProgramById: jest.fn(),
    }));

    ProjectService.getProjectsByUsagerId = jest
      .fn()
      .mockResolvedValue(mockProjects);
    ProgramProjectService.getProgramProjectsWithDetails = jest
      .fn()
      .mockResolvedValue(expectedResponse);

    const response = await request(app)
      .get(`/program-projects/usagers/${usagerId}/details`)
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expectedResponse);
    expect(
      ProgramProjectService.getProgramProjectsWithDetails
    ).toHaveBeenCalledWith(usagerId, null);
  });

  it("should return filtered results when programId is provided", async () => {
    const usagerId = "user123";
    const programId = "program123";

    const expectedResponse = [
      {
        programProject: {
          _id: "programProject123",
          programId: "program123",
          projectId: "project123",
          initialIndex: { score: 2900 },
          auditedIndex: { score: 2800 },
          lastIndex: { score: 2300 },
          updatedAt: "2025-12-10T00:00:00.000Z",
        },
        program: {
          _id: "program123",
          name: "Program 1",
          acronym: "P1",
          aim: "Development",
        },
        project: {
          _id: "project123",
          title: "Project 1",
          description: "Description 1",
        },
        initIndex: 2900,
        firstAuditedIndex: 2800,
        lastAuditedIndex: 2300,
        lastModificationDate: "2025-12-10T00:00:00.000Z",
      },
    ];

    ProgramProjectService.getProgramProjectsWithDetails = jest
      .fn()
      .mockResolvedValue(expectedResponse);

    const response = await request(app)
      .get(
        `/program-projects/usagers/${usagerId}/details?programId=${programId}`
      )
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expectedResponse);
    expect(
      ProgramProjectService.getProgramProjectsWithDetails
    ).toHaveBeenCalledWith(usagerId, programId);
  });

  it("should return 400 if usagerId is missing", async () => {
    const response = await request(app)
      .get(`/program-projects/usagers//details`)
      .set("Authorization", token);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("message", "User ID is required");
  });

  it("should return 401 if no token is provided", async () => {
    const usagerId = "user123";

    const response = await request(app).get(
      `/program-projects/usagers/${usagerId}/details`
    );

    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty("message", "Authorization required");
  });

  it("should return empty array if no program projects are found", async () => {
    const usagerId = "user123";

    ProgramProjectService.getProgramProjectsWithDetails = jest
      .fn()
      .mockResolvedValue([]);

    const response = await request(app)
      .get(`/program-projects/usagers/${usagerId}/details`)
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });
});
