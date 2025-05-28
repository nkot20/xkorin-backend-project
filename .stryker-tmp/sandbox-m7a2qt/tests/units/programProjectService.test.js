// @ts-nocheck
// __tests__/services/ProgramProjectService.test.js

const ProgramProjectService = require("../../services/ProgramProjectService");
const programProjectRepository = require("../../repositories/ProgramProjectRepository");
const ProgramProjectNotFoundError = require("../../exceptions/programProject/ProgramProjectNotFoundError");
const CustomError = require("../../exceptions/CustomError");
const logger = require("../../logger");

// Mock dependencies
jest.mock("../../repositories/ProgramProjectRepository");
jest.mock("../../logger");

describe("ProgramProjectService", () => {
  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();
  });

  describe("createProgramProject", () => {
    it("should create a program-project relationship successfully", async () => {
      // Test data
      const programProjectData = {
        programId: "507f1f77bcf86cd799439001",
        projectId: "507f1f77bcf86cd799439002",
        initialIndex: {
          examId: "507f1f77bcf86cd799439003",
          score: 75,
        },
        phases_status: [
          {
            phaseId: "507f1f77bcf86cd799439004",
            status: "in_progress",
            steps: [
              {
                stepId: "507f1f77bcf86cd799439005",
                status: "in_progress",
              },
            ],
          },
        ],
      };

      const createdProgramProject = {
        _id: "507f1f77bcf86cd799439006",
        ...programProjectData,
      };

      // Configure mocks
      programProjectRepository.findByProgramAndProject.mockResolvedValue(null);
      programProjectRepository.create.mockResolvedValue(createdProgramProject);

      // Execute test
      const result = await ProgramProjectService.createProgramProject(
        programProjectData
      );

      // Assertions
      expect(
        programProjectRepository.findByProgramAndProject
      ).toHaveBeenCalledWith(
        programProjectData.programId,
        programProjectData.projectId
      );
      expect(programProjectRepository.create).toHaveBeenCalledWith(
        programProjectData
      );
      expect(result).toEqual(createdProgramProject);
    });

    it("should return existing relationship if it already exists", async () => {
      // Test data
      const programProjectData = {
        programId: "507f1f77bcf86cd799439001",
        projectId: "507f1f77bcf86cd799439002",
      };

      const existingProgramProject = {
        _id: "507f1f77bcf86cd799439006",
        programId: "507f1f77bcf86cd799439001",
        projectId: "507f1f77bcf86cd799439002",
      };

      // Configure mock
      programProjectRepository.findByProgramAndProject.mockResolvedValue(
        existingProgramProject
      );

      // Execute test
      const result = await ProgramProjectService.createProgramProject(
        programProjectData
      );

      // Assertions
      expect(
        programProjectRepository.findByProgramAndProject
      ).toHaveBeenCalledWith(
        programProjectData.programId,
        programProjectData.projectId
      );
      expect(programProjectRepository.create).not.toHaveBeenCalled();
      expect(result).toEqual(existingProgramProject);
    });

    it("should reject with error for invalid programId", async () => {
      // Test data with invalid programId
      const programProjectData = {
        programId: "invalid_id",
        projectId: "507f1f77bcf86cd799439002",
      };

      // Execute and assert
      await expect(
        ProgramProjectService.createProgramProject(programProjectData)
      ).rejects.toThrow(CustomError);
      expect(
        programProjectRepository.findByProgramAndProject
      ).not.toHaveBeenCalled();
      expect(programProjectRepository.create).not.toHaveBeenCalled();
    });

    it("should reject with error for invalid projectId", async () => {
      // Test data with invalid projectId
      const programProjectData = {
        programId: "507f1f77bcf86cd799439001",
        projectId: "invalid_id",
      };

      // Execute and assert
      await expect(
        ProgramProjectService.createProgramProject(programProjectData)
      ).rejects.toThrow(CustomError);
      expect(
        programProjectRepository.findByProgramAndProject
      ).not.toHaveBeenCalled();
      expect(programProjectRepository.create).not.toHaveBeenCalled();
    });

    it("should reject with error for invalid examId in initialIndex", async () => {
      // Test data with invalid examId
      const programProjectData = {
        programId: "507f1f77bcf86cd799439001",
        projectId: "507f1f77bcf86cd799439002",
        initialIndex: {
          examId: "invalid_id",
          score: 75,
        },
      };

      // Execute and assert
      await expect(
        ProgramProjectService.createProgramProject(programProjectData)
      ).rejects.toThrow(CustomError);
      expect(programProjectRepository.create).not.toHaveBeenCalled();
    });

    it("should reject with error for invalid phaseId in phases_status", async () => {
      // Test data with invalid phaseId
      const programProjectData = {
        programId: "507f1f77bcf86cd799439001",
        projectId: "507f1f77bcf86cd799439002",
        phases_status: [
          {
            phaseId: "invalid_id",
            status: "in_progress",
          },
        ],
      };

      // Execute and assert
      await expect(
        ProgramProjectService.createProgramProject(programProjectData)
      ).rejects.toThrow(CustomError);
      expect(programProjectRepository.create).not.toHaveBeenCalled();
    });

    it("should reject with error for invalid stepId in phases_status.steps", async () => {
      // Test data with invalid stepId
      const programProjectData = {
        programId: "507f1f77bcf86cd799439001",
        projectId: "507f1f77bcf86cd799439002",
        phases_status: [
          {
            phaseId: "507f1f77bcf86cd799439004",
            status: "in_progress",
            steps: [
              {
                stepId: "invalid_id",
                status: "in_progress",
              },
            ],
          },
        ],
      };

      // Execute and assert
      await expect(
        ProgramProjectService.createProgramProject(programProjectData)
      ).rejects.toThrow(CustomError);
      expect(programProjectRepository.create).not.toHaveBeenCalled();
    });
  });

  describe("getProgramProjectById", () => {
    it("should retrieve a program-project relationship by ID successfully", async () => {
      // Test data
      const programProjectId = "507f1f77bcf86cd799439006";
      const programProject = {
        _id: programProjectId,
        programId: "507f1f77bcf86cd799439001",
        projectId: "507f1f77bcf86cd799439002",
      };

      // Configure mock
      programProjectRepository.findById.mockResolvedValue(programProject);

      // Execute test
      const result = await ProgramProjectService.getProgramProjectById(
        programProjectId
      );

      // Assertions
      expect(programProjectRepository.findById).toHaveBeenCalledWith(
        programProjectId
      );
      expect(result).toEqual(programProject);
    });

    it("should reject with ProgramProjectNotFoundError if relationship not found", async () => {
      // Configure mock to return null (relationship not found)
      programProjectRepository.findById.mockResolvedValue(null);

      await expect(
        ProgramProjectService.getProgramProjectById("507f1f77bcf86cd799439006")
      ).rejects.toThrow(ProgramProjectNotFoundError);
    });
  });

  describe("getProgramProjectByProgramAndProject", () => {
    it("should retrieve relationship by program and project IDs successfully", async () => {
      // Test data
      const programId = "507f1f77bcf86cd799439001";
      const projectId = "507f1f77bcf86cd799439002";
      const programProject = {
        _id: "507f1f77bcf86cd799439006",
        programId,
        projectId,
      };

      // Configure mock
      programProjectRepository.findByProgramAndProject.mockResolvedValue(
        programProject
      );

      // Execute test
      const result =
        await ProgramProjectService.getProgramProjectByProgramAndProject(
          programId,
          projectId
        );

      // Assertions
      expect(
        programProjectRepository.findByProgramAndProject
      ).toHaveBeenCalledWith(programId, projectId);
      expect(result).toEqual(programProject);
    });

    it("should reject with ProgramProjectNotFoundError if relationship not found", async () => {
      // Configure mock to return null (relationship not found)
      programProjectRepository.findByProgramAndProject.mockResolvedValue(null);

      await expect(
        ProgramProjectService.getProgramProjectByProgramAndProject(
          "507f1f77bcf86cd799439001",
          "507f1f77bcf86cd799439002"
        )
      ).rejects.toThrow(ProgramProjectNotFoundError);
    });
  });

  describe("getProgramProjectsByProgramId", () => {
    it("should retrieve all relationships for a program successfully", async () => {
      // Test data
      const programId = "507f1f77bcf86cd799439001";
      const programProjects = [
        {
          _id: "507f1f77bcf86cd799439006",
          programId,
          projectId: "507f1f77bcf86cd799439002",
        },
        {
          _id: "507f1f77bcf86cd799439007",
          programId,
          projectId: "507f1f77bcf86cd799439003",
        },
      ];

      // Configure mock
      programProjectRepository.findByProgramId.mockResolvedValue(
        programProjects
      );

      // Execute test
      const result = await ProgramProjectService.getProgramProjectsByProgramId(
        programId
      );

      // Assertions
      expect(programProjectRepository.findByProgramId).toHaveBeenCalledWith(
        programId
      );
      expect(result).toEqual(programProjects);
    });
  });

  describe("getProgramProjectsByProjectId", () => {
    it("should retrieve all relationships for a project successfully", async () => {
      // Test data
      const projectId = "507f1f77bcf86cd799439002";
      const programProjects = [
        {
          _id: "507f1f77bcf86cd799439006",
          programId: "507f1f77bcf86cd799439001",
          projectId,
        },
        {
          _id: "507f1f77bcf86cd799439007",
          programId: "507f1f77bcf86cd799439004",
          projectId,
        },
      ];

      // Configure mock
      programProjectRepository.findByProjectId.mockResolvedValue(
        programProjects
      );

      // Execute test
      const result = await ProgramProjectService.getProgramProjectsByProjectId(
        projectId
      );

      // Assertions
      expect(programProjectRepository.findByProjectId).toHaveBeenCalledWith(
        projectId
      );
      expect(result).toEqual(programProjects);
    });
  });

  describe("updateProgramProject", () => {
    it("should update a program-project relationship successfully", async () => {
      // Test data
      const programProjectId = "507f1f77bcf86cd799439006";
      const updateData = {
        initialIndex: {
          examId: "507f1f77bcf86cd799439003",
          score: 80,
        },
      };
      const existingProgramProject = {
        _id: programProjectId,
        programId: "507f1f77bcf86cd799439001",
        projectId: "507f1f77bcf86cd799439002",
        initialIndex: {
          examId: "507f1f77bcf86cd799439003",
          score: 75,
        },
      };
      const updatedProgramProject = {
        _id: programProjectId,
        programId: "507f1f77bcf86cd799439001",
        projectId: "507f1f77bcf86cd799439002",
        initialIndex: {
          examId: "507f1f77bcf86cd799439003",
          score: 80,
        },
      };

      // Configure mocks
      programProjectRepository.findById.mockResolvedValue(
        existingProgramProject
      );
      programProjectRepository.update.mockResolvedValue(updatedProgramProject);

      // Execute test
      const result = await ProgramProjectService.updateProgramProject(
        programProjectId,
        updateData
      );

      // Assertions
      expect(programProjectRepository.findById).toHaveBeenCalledWith(
        programProjectId
      );
      expect(programProjectRepository.update).toHaveBeenCalledWith(
        programProjectId,
        updateData
      );
      expect(result).toEqual(updatedProgramProject);
    });

    it("should reject with ProgramProjectNotFoundError if relationship not found", async () => {
      // Configure mock to return null (relationship not found)
      programProjectRepository.findById.mockResolvedValue(null);

      await expect(
        ProgramProjectService.updateProgramProject(
          "507f1f77bcf86cd799439006",
          {}
        )
      ).rejects.toThrow(ProgramProjectNotFoundError);
      expect(programProjectRepository.update).not.toHaveBeenCalled();
    });
  });

  describe("deleteProgramProject", () => {
    it("should delete a program-project relationship successfully", async () => {
      // Test data
      const programProjectId = "507f1f77bcf86cd799439006";
      const existingProgramProject = {
        _id: programProjectId,
        programId: "507f1f77bcf86cd799439001",
        projectId: "507f1f77bcf86cd799439002",
      };

      // Configure mocks
      programProjectRepository.findById.mockResolvedValue(
        existingProgramProject
      );

      // Execute test
      const result = await ProgramProjectService.deleteProgramProject(
        programProjectId
      );

      // Assertions
      expect(programProjectRepository.findById).toHaveBeenCalledWith(
        programProjectId
      );
      expect(programProjectRepository.delete).toHaveBeenCalledWith(
        programProjectId
      );
      expect(result).toEqual({
        success: true,
        message: "Program-project relationship deleted successfully",
      });
    });

    it("should reject with ProgramProjectNotFoundError if relationship not found", async () => {
      // Configure mock to return null (relationship not found)
      programProjectRepository.findById.mockResolvedValue(null);

      await expect(
        ProgramProjectService.deleteProgramProject("507f1f77bcf86cd799439006")
      ).rejects.toThrow(ProgramProjectNotFoundError);
      expect(programProjectRepository.delete).not.toHaveBeenCalled();
    });
  });

  describe("updateIndex", () => {
    it("should update an index score successfully", async () => {
      // Test data
      const programProjectId = "507f1f77bcf86cd799439006";
      const indexType = "initialIndex";
      const examId = "507f1f77bcf86cd799439003";
      const score = 85;

      const existingProgramProject = {
        _id: programProjectId,
        programId: "507f1f77bcf86cd799439001",
        projectId: "507f1f77bcf86cd799439002",
        initialIndex: {
          examId: "507f1f77bcf86cd799439003",
          score: 75,
        },
      };

      const updatedProgramProject = {
        _id: programProjectId,
        programId: "507f1f77bcf86cd799439001",
        projectId: "507f1f77bcf86cd799439002",
        initialIndex: {
          examId: "507f1f77bcf86cd799439003",
          score: 85,
        },
      };

      // Configure mocks
      programProjectRepository.findById.mockResolvedValue(
        existingProgramProject
      );
      programProjectRepository.updateIndex.mockResolvedValue(
        updatedProgramProject
      );

      // Execute test
      const result = await ProgramProjectService.updateIndex(
        programProjectId,
        indexType,
        examId,
        score
      );

      // Assertions
      expect(programProjectRepository.findById).toHaveBeenCalledWith(
        programProjectId
      );
      expect(programProjectRepository.updateIndex).toHaveBeenCalledWith(
        programProjectId,
        indexType,
        { examId, score }
      );
      expect(result).toEqual(updatedProgramProject);
    });

    it("should reject with error for invalid index type", async () => {
      await expect(
        ProgramProjectService.updateIndex(
          "507f1f77bcf86cd799439006",
          "invalidIndex",
          "507f1f77bcf86cd799439003",
          85
        )
      ).rejects.toThrow(CustomError);
      expect(programProjectRepository.updateIndex).not.toHaveBeenCalled();
    });

    it("should reject with error for invalid examId", async () => {
      await expect(
        ProgramProjectService.updateIndex(
          "507f1f77bcf86cd799439006",
          "initialIndex",
          "invalid_id",
          85
        )
      ).rejects.toThrow(CustomError);
      expect(programProjectRepository.updateIndex).not.toHaveBeenCalled();
    });

    it("should reject with error for invalid score", async () => {
      await expect(
        ProgramProjectService.updateIndex(
          "507f1f77bcf86cd799439006",
          "initialIndex",
          "507f1f77bcf86cd799439003",
          -5
        )
      ).rejects.toThrow(CustomError);
      expect(programProjectRepository.updateIndex).not.toHaveBeenCalled();
    });

    it("should reject with ProgramProjectNotFoundError if relationship not found", async () => {
      // Configure mock to return null (relationship not found)
      programProjectRepository.findById.mockResolvedValue(null);

      await expect(
        ProgramProjectService.updateIndex(
          "507f1f77bcf86cd799439006",
          "initialIndex",
          "507f1f77bcf86cd799439003",
          85
        )
      ).rejects.toThrow(ProgramProjectNotFoundError);
      expect(programProjectRepository.updateIndex).not.toHaveBeenCalled();
    });
  });

  describe("updatePhaseStatus", () => {
    it("should update a phase status successfully", async () => {
      // Test data
      const programId = "507f1f77bcf86cd799439001";
      const projectId = "507f1f77bcf86cd799439002";
      const phaseId = "507f1f77bcf86cd799439004";
      const status = "completed";

      const existingProgramProject = {
        _id: "507f1f77bcf86cd799439006",
        programId,
        projectId,
        phases_status: [
          {
            phaseId,
            status: "in_progress",
          },
        ],
      };

      const updatedProgramProject = {
        _id: "507f1f77bcf86cd799439006",
        programId,
        projectId,
        phases_status: [
          {
            phaseId,
            status: "completed",
          },
        ],
      };

      // Configure mocks
      programProjectRepository.findByProgramAndProject.mockResolvedValue(
        existingProgramProject
      );
      programProjectRepository.updatePhaseStatus.mockResolvedValue(
        updatedProgramProject
      );

      // Execute test
      const result = await ProgramProjectService.updatePhaseStatus(
        programId,
        projectId,
        phaseId,
        status
      );

      // Assertions
      expect(
        programProjectRepository.findByProgramAndProject
      ).toHaveBeenCalledWith(programId, projectId);
      expect(programProjectRepository.updatePhaseStatus).toHaveBeenCalledWith(
        programId,
        projectId,
        phaseId,
        status
      );
      expect(result).toEqual(updatedProgramProject);
    });

    it("should reject with ProgramProjectNotFoundError if relationship not found", async () => {
      // Configure mock to return null (relationship not found)
      programProjectRepository.findByProgramAndProject.mockResolvedValue(null);

      await expect(
        ProgramProjectService.updatePhaseStatus(
          "507f1f77bcf86cd799439001",
          "507f1f77bcf86cd799439002",
          "507f1f77bcf86cd799439004",
          "completed"
        )
      ).rejects.toThrow(ProgramProjectNotFoundError);
      expect(programProjectRepository.updatePhaseStatus).not.toHaveBeenCalled();
    });
  });

  describe("updateStepStatus", () => {
    it("should update a step status successfully", async () => {
      // Test data
      const programId = "507f1f77bcf86cd799439001";
      const projectId = "507f1f77bcf86cd799439002";
      const phaseId = "507f1f77bcf86cd799439004";
      const stepId = "507f1f77bcf86cd799439005";
      const status = "completed";

      const existingProgramProject = {
        _id: "507f1f77bcf86cd799439006",
        programId,
        projectId,
        phases_status: [
          {
            phaseId,
            status: "in_progress",
            steps: [
              {
                stepId,
                status: "in_progress",
              },
            ],
          },
        ],
      };

      const updatedProgramProject = {
        _id: "507f1f77bcf86cd799439006",
        programId,
        projectId,
        phases_status: [
          {
            phaseId,
            status: "in_progress",
            steps: [
              {
                stepId,
                status: "completed",
              },
            ],
          },
        ],
      };

      // Configure mocks
      programProjectRepository.findByProgramAndProject.mockResolvedValue(
        existingProgramProject
      );
      programProjectRepository.updateStepStatus.mockResolvedValue(
        updatedProgramProject
      );

      // Execute test
      const result = await ProgramProjectService.updateStepStatus(
        programId,
        projectId,
        phaseId,
        stepId,
        status
      );

      // Assertions
      expect(
        programProjectRepository.findByProgramAndProject
      ).toHaveBeenCalledWith(programId, projectId);
      expect(programProjectRepository.updateStepStatus).toHaveBeenCalledWith(
        programId,
        projectId,
        phaseId,
        stepId,
        status
      );
      expect(result).toEqual(updatedProgramProject);
    });

    it("should reject with ProgramProjectNotFoundError if relationship not found", async () => {
      // Configure mock to return null (relationship not found)
      programProjectRepository.findByProgramAndProject.mockResolvedValue(null);

      await expect(
        ProgramProjectService.updateStepStatus(
          "507f1f77bcf86cd799439001",
          "507f1f77bcf86cd799439002",
          "507f1f77bcf86cd799439004",
          "507f1f77bcf86cd799439005",
          "completed"
        )
      ).rejects.toThrow(ProgramProjectNotFoundError);
      expect(programProjectRepository.updateStepStatus).not.toHaveBeenCalled();
    });
  });

  describe("addPhase", () => {
    it("should add a phase to a program-project relationship successfully", async () => {
      // Test data
      const programId = "507f1f77bcf86cd799439001";
      const projectId = "507f1f77bcf86cd799439002";
      const phaseData = {
        phaseId: "507f1f77bcf86cd799439004",
        status: "in_progress",
        steps: [
          {
            stepId: "507f1f77bcf86cd799439005",
            status: "in_progress",
          },
        ],
      };

      const existingProgramProject = {
        _id: "507f1f77bcf86cd799439006",
        programId,
        projectId,
        phases_status: [],
      };

      const updatedProgramProject = {
        _id: "507f1f77bcf86cd799439006",
        programId,
        projectId,
        phases_status: [phaseData],
      };

      // Configure mocks
      programProjectRepository.findByProgramAndProject.mockResolvedValue(
        existingProgramProject
      );
      programProjectRepository.addPhaseStatus.mockResolvedValue(
        updatedProgramProject
      );

      // Execute test
      const result = await ProgramProjectService.addPhase(
        programId,
        projectId,
        phaseData
      );

      // Assertions
      expect(
        programProjectRepository.findByProgramAndProject
      ).toHaveBeenCalledWith(programId, projectId);
      expect(programProjectRepository.addPhaseStatus).toHaveBeenCalledWith(
        programId,
        projectId,
        phaseData
      );
      expect(result).toEqual(updatedProgramProject);
    });

    it("should reject with ProgramProjectNotFoundError if relationship not found", async () => {
      // Configure mock to return null (relationship not found)
      programProjectRepository.findByProgramAndProject.mockResolvedValue(null);

      const phaseData = {
        phaseId: "507f1f77bcf86cd799439004",
        status: "in_progress",
      };

      await expect(
        ProgramProjectService.addPhase(
          "507f1f77bcf86cd799439001",
          "507f1f77bcf86cd799439002",
          phaseData
        )
      ).rejects.toThrow(ProgramProjectNotFoundError);
      expect(programProjectRepository.addPhaseStatus).not.toHaveBeenCalled();
    });
  });

  describe("getProgramProjectWithDetails", () => {
    it("should retrieve program-project with populated fields successfully", async () => {
      // Test data
      const programProjectId = "507f1f77bcf86cd799439006";
      const fields = ["programId", "projectId"];

      const programProjectWithDetails = {
        _id: programProjectId,
        programId: {
          _id: "507f1f77bcf86cd799439001",
          name: "Test Program",
        },
        projectId: {
          _id: "507f1f77bcf86cd799439002",
          title: "Test Project",
        },
      };

      // Configure mock
      programProjectRepository.findWithPopulate.mockResolvedValue([
        programProjectWithDetails,
      ]);

      // Execute test
      const result = await ProgramProjectService.getProgramProjectWithDetails(
        programProjectId,
        fields
      );

      // Assertions
      expect(programProjectRepository.findWithPopulate).toHaveBeenCalledWith(
        { _id: programProjectId },
        fields
      );
      expect(result).toEqual(programProjectWithDetails);
    });

    it("should reject with ProgramProjectNotFoundError if relationship not found", async () => {
      // Configure mock to return empty array (relationship not found)
      programProjectRepository.findWithPopulate.mockResolvedValue([]);

      await expect(
        ProgramProjectService.getProgramProjectWithDetails(
          "507f1f77bcf86cd799439006"
        )
      ).rejects.toThrow(ProgramProjectNotFoundError);
    });
  });
});
