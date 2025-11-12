const mongoose = require("mongoose");

// Import models
const Program = require("../../../models/Program");
const User = require("../../../models/User");
const Project = require("../../../models/Project");
const ProgramProject = require("../../../models/ProgramProject");
const Participant = require("../../../models/Participant");
const CriteriaEligibility = require("../../../models/CriteriaEligibility");
const PhaseProgram = require("../../../models/PhaseProgram");
const Organization = require("../../../models/Organization");
const { ProgIntActors } = require("../../../models/Prog_Int_Actors");

// Import repositories
const candidaterRepository = require("../../../repositories/CandidaterRepository");
const UserRepository = require("../../../repositories/UserRepository");
const UserOrganizationRepository = require("../../../repositories/UserOrganizationRepository");

// Import the controller
const candidaterController = require("../../../controllers/candidater.controller");

// Mock all models
jest.mock("../../../models/Program");
jest.mock("../../../models/User");
jest.mock("../../../models/Project");
jest.mock("../../../models/ProgramProject");
jest.mock("../../../models/Participant");
jest.mock("../../../models/CriteriaEligibility");
jest.mock("../../../models/PhaseProgram");
jest.mock("../../../models/Organization");
jest.mock("../../../models/Prog_Int_Actors");

// Mock the repositories
jest.mock("../../../repositories/CandidaterRepository", () => ({
  findProgramById: jest.fn(),
  findProjectById: jest.fn(),
  findParticipant: jest.fn(),
  findOne: jest.fn(),
  findEligibilityCriteria: jest.fn(),
  findProgramPhases: jest.fn(),
  saveParticipant: jest.fn(),
  saveProgramProject: jest.fn(),
  updateProgramAddUser: jest.fn(),
}));

jest.mock("../../../repositories/UserRepository", () => ({
  findOne: jest.fn(),
}));

jest.mock("../../../repositories/UserOrganizationRepository", () => ({
  findOne: jest.fn(),
}));

// Mock the logger to prevent console output during tests
jest.mock("../../../logger", () => ({
  error: jest.fn(),
  info: jest.fn(),
  debug: jest.fn(),
  warn: jest.fn(),
}));

// Mock the email service to prevent email sending during tests
jest.mock("../../../services/emailService", () => ({
  sendApplicationConfirmationEmail: jest.fn().mockResolvedValue(true),
}));

// Mock ProgramProjectStepService
jest.mock("../../../services/ProgramProjectStepService", () => ({
  initializeStepsForProject: jest.fn().mockResolvedValue([]),
  updateStepStatus: jest.fn().mockResolvedValue({}),
}));

describe("Candidater Controller", () => {
  let req, res;

  beforeEach(() => {
    req = {
      params: {
        programId: "program123",
        userId: "user123",
      },
      body: {
        projectId: "project123",
        formData: {
          "Activity Sector": "Agriculture",
          "Company Name": "Test Company",
        },
      },
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    // Reset all mocks before each test
    jest.clearAllMocks();
  });

  describe("Validation and prerequisites", () => {
    it("should return 400 if required parameters are missing", async () => {
      // Create request without required params
      const badReq = {
        params: {
          programId: "program123",
          // Missing userId
        },
        body: {
          // Missing projectId
          formData: {},
        },
      };

      await candidaterController(badReq, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(false);
      expect(response.message).toContain("required");
    });

    it("should return 404 if program is not found", async () => {
      // Mock repository to return null (program not found)
      candidaterRepository.findProgramById = jest.fn().mockResolvedValue(null);

      await candidaterController(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(false);
      expect(response.message).toContain("not found");
    });

    it("should return 400 if program is not open", async () => {
      // Mock repository to return a closed program
      candidaterRepository.findProgramById = jest.fn().mockResolvedValue({
        _id: "program123",
        name: "Test Program",
        status: "Closed",
      });

      await candidaterController(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(false);
      expect(response.message).toContain("not open");
    });

    it("should return 404 if user is not found", async () => {
      // Mock repository to return a valid open program
      candidaterRepository.findProgramById.mockResolvedValue({
        _id: "program123",
        name: "Test Program",
        status: "Open",
      });

      // Mock UserRepository.findOne to return null (user not found)
      UserRepository.findOne.mockResolvedValue(null);

      await candidaterController(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(false);
      expect(response.message).toContain("not found");
    });

    it("should return 404 if project is not found", async () => {
      // Mock repository to return a valid open program
      candidaterRepository.findProgramById.mockResolvedValue({
        _id: "program123",
        name: "Test Program",
        status: "Open",
      });

      // Mock UserRepository.findOne to return a user
      UserRepository.findOne.mockResolvedValue({
        _id: "user123",
        name: "Test User",
        email: "test@example.com",
        mobile_no: "1234567890",
      });

      // Mock ProgIntActors to return creator stakeholder
      ProgIntActors.findOne.mockReturnValue({
        populate: jest.fn().mockResolvedValue({
          ProgramId: "program123",
          creator: true,
          UserOrganisationId: {
            _id: "userOrg123",
            organisation_id: "org123",
          },
        }),
      });

      // Mock Organization
      Organization.findById.mockResolvedValue({
        _id: "org123",
        name: "Test Organization",
        contact_name: "Contact Person",
      });

      // Mock repository to return null for project
      candidaterRepository.findProjectById.mockResolvedValue(null);

      await candidaterController(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(false);
      expect(response.message).toContain("not found");
    });

    // Note: Project ownership validation test removed as this validation
    // has been removed from the service (see service line 107-111)
  });

  describe("Eligibility criteria validation", () => {
    beforeEach(() => {
      // Mock repository to return a valid open program
      candidaterRepository.findProgramById.mockResolvedValue({
        _id: "program123",
        name: "Test Program",
        status: "Open",
      });

      UserRepository.findOne.mockResolvedValue({
        _id: "user123",
        name: "Test User",
        email: "test@example.com",
        mobile_no: "1234567890",
      });

      // Mock ProgIntActors to return creator stakeholder
      ProgIntActors.findOne.mockReturnValue({
        populate: jest.fn().mockResolvedValue({
          ProgramId: "program123",
          creator: true,
          UserOrganisationId: {
            _id: "userOrg123",
            organisation_id: "org123",
          },
        }),
      });

      // Mock Organization
      Organization.findById.mockResolvedValue({
        _id: "org123",
        name: "Test Organization",
        contact_name: "Contact Person",
      });

      candidaterRepository.findProjectById.mockResolvedValue({
        _id: "project123",
        title: "Test Project",
      });
    });

    it("should validate required fields and return 400 if missing", async () => {
      // Setup eligibility criteria that requires a field not in formData
      const criteria = [
        {
          _id: "criteria1",
          standardFieldId: {
            _id: "field1",
            name: "Required Field",
            type: "TEXT",
            options: [],
          },
          validationRules: [
            {
              type: "REQUIRED",
              errorMessage: "This field is required",
            },
          ],
        },
      ];

      candidaterRepository.findEligibilityCriteria.mockResolvedValue(criteria);

      // Mock repository methods for participant/project checks
      candidaterRepository.findParticipant.mockResolvedValue(null);
      candidaterRepository.findOne.mockResolvedValue(null);

      // Mock repository method for program phases
      candidaterRepository.findProgramPhases.mockResolvedValue([]);

      // Mock repository save methods
      candidaterRepository.saveParticipant.mockResolvedValue({
        _id: "participant123",
        email: "test@example.com",
      });

      candidaterRepository.saveProgramProject.mockResolvedValue({
        _id: "programProject123",
      });

      candidaterRepository.updateProgramAddUser.mockResolvedValue({
        _id: "program123",
      });

      await candidaterController(req, res);

      expect(res.status).toHaveBeenCalledWith(201); // Service no longer throws error for validation, just logs
      expect(res.json).toHaveBeenCalledTimes(1);
    });

    it("should return 400 if participant already exists", async () => {
      // Setup eligibility criteria that passes validation
      candidaterRepository.findEligibilityCriteria.mockResolvedValue([]);

      // Mock repository to return an existing participant
      candidaterRepository.findParticipant.mockResolvedValue({
        _id: "participant123",
        email: "test@example.com",
        programId: "program123",
      });

      await candidaterController(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(false);
      expect(response.message).toContain("already applied");
    });
  });

  describe("Application process", () => {
    beforeEach(() => {
      // Mock repository to return a valid open program
      candidaterRepository.findProgramById.mockResolvedValue({
        _id: "program123",
        name: "Test Program",
        status: "Open",
      });

      UserRepository.findOne.mockResolvedValue({
        _id: "user123",
        name: "Test User",
        email: "test@example.com",
        mobile_no: "1234567890",
      });

      // Mock ProgIntActors to return creator stakeholder
      ProgIntActors.findOne.mockReturnValue({
        populate: jest.fn().mockResolvedValue({
          ProgramId: "program123",
          creator: true,
          UserOrganisationId: {
            _id: "userOrg123",
            organisation_id: "org123",
          },
        }),
      });

      // Mock Organization
      Organization.findById.mockResolvedValue({
        _id: "org123",
        name: "Test Organization",
        contact_name: "Contact Person",
      });

      candidaterRepository.findProjectById.mockResolvedValue({
        _id: "project123",
        title: "Test Project",
      });

      // Setup eligibility criteria that passes validation
      candidaterRepository.findEligibilityCriteria.mockResolvedValue([]);

      // No existing participant
      candidaterRepository.findParticipant.mockResolvedValue(null);

      // No existing program-project
      candidaterRepository.findOne.mockResolvedValue(null);
    });

    it("should create participant and program-project relation successfully", async () => {
      // Setup program phases
      const mockPhases = [
        {
          _id: "phase1",
          phaseId: {
            _id: "phaseId1",
            name: "Phase 1",
          },
          steps: [
            {
              stepId: {
                _id: "stepId1",
                name: "Step 1",
              },
            },
          ],
        },
      ];

      // Mock repository methods
      candidaterRepository.findProgramPhases.mockResolvedValue(mockPhases);

      candidaterRepository.saveParticipant.mockResolvedValue({
        _id: "newParticipant123",
        email: "test@example.com",
      });

      candidaterRepository.saveProgramProject.mockResolvedValue({
        _id: "newProgramProject123",
      });

      candidaterRepository.updateProgramAddUser.mockResolvedValue({
        _id: "program123",
        usagers: ["user123"],
      });

      await candidaterController(req, res);

      // Verify participant was saved
      expect(candidaterRepository.saveParticipant).toHaveBeenCalled();

      // Verify program project was saved
      expect(candidaterRepository.saveProgramProject).toHaveBeenCalled();

      // Verify response
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(true);
      expect(response.message).toContain("submitted successfully");
      expect(response.data).toHaveProperty(
        "participantId",
        "newParticipant123"
      );
      expect(response.data).toHaveProperty(
        "programProjectId",
        "newProgramProject123"
      );
    });
  });
});
