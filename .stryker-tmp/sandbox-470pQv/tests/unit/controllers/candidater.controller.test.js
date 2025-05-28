// @ts-nocheck
const mongoose = require("mongoose");

// Import models
const Program = require("../../../models/Program");
const User = require("../../../models/User");
const Usager = require("../../../models/Usager");
const Project = require("../../../models/Project");
const ProgramProject = require("../../../models/ProgramProject");
const Participant = require("../../../models/Participant");
const CriteriaEligibility = require("../../../models/CriteriaEligibility");
const PhaseProgram = require("../../../models/PhaseProgram");

// Import the controller
const candidaterController = require("../../../controllers/candidater.controller");

// Mock the logger to prevent console output during tests
jest.mock("../../../logger", () => ({
  error: jest.fn(),
  info: jest.fn(),
  debug: jest.fn(),
  warn: jest.fn(),
}));

describe("Candidater Controller", () => {
  let req, res;

  beforeEach(() => {
    req = {
      params: {
        programId: "program123",
        usagerId: "usager123",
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
          // Missing usagerId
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
      // Stub Program.findById to return null
      Program.findById = jest.fn().mockResolvedValue(null);

      await candidaterController(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(false);
      expect(response.message).toContain("not found");
    });

    it("should return 400 if program is not open", async () => {
      // Stub Program.findById to return a program that's not open
      Program.findById = jest.fn().mockResolvedValue({
        _id: "program123",
        status: "Closed",
      });

      await candidaterController(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(false);
      expect(response.message).toContain("not open");
    });

    it("should return 404 if usager is not found", async () => {
      // Setup stubs for the program found case
      Program.findById = jest.fn().mockResolvedValue({
        _id: "program123",
        status: "Open",
      });

      // Stub Usager.findById to return null
      Usager.findById = jest.fn().mockResolvedValue(null);

      await candidaterController(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(false);
      expect(response.message).toContain("not found");
    });

    it("should return 404 if project is not found", async () => {
      // Setup stubs for the program and usager found case
      Program.findById = jest.fn().mockResolvedValue({
        _id: "program123",
        status: "Open",
      });

      Usager.findById = jest.fn().mockResolvedValue({
        _id: "usager123",
        user_id: ["user123"],
        function: "Developer",
      });

      User.findOne = jest.fn().mockResolvedValue({
        _id: "user123",
        email: "test@example.com",
        mobile_no: "1234567890",
        toObject: () => ({
          _id: "user123",
          email: "test@example.com",
          mobile_no: "1234567890",
        }),
      });

      // Stub Project.findById to return null
      Project.findById = jest.fn().mockResolvedValue(null);

      await candidaterController(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(false);
      expect(response.message).toContain("not found");
    });

    it("should return 403 if project does not belong to usager", async () => {
      // Setup stubs
      Program.findById = jest.fn().mockResolvedValue({
        _id: "program123",
        status: "Open",
      });

      Usager.findById = jest.fn().mockResolvedValue({
        _id: "usager123",
        user_id: ["user123"],
        function: "Developer",
        toObject: () => ({
          _id: "usager123",
          user_id: ["user123"],
          function: "Developer",
        }),
      });

      User.findOne = jest.fn().mockResolvedValue({
        _id: "user123",
        email: "test@example.com",
        mobile_no: "1234567890",
        toObject: () => ({
          _id: "user123",
          email: "test@example.com",
          mobile_no: "1234567890",
        }),
      });

      // Stub Project.findById to return a project with different usagerId
      Project.findById = jest.fn().mockResolvedValue({
        _id: "project123",
        usagerId: "different_usager", // Different from usager123
        toString: () => "different_usager",
      });

      await candidaterController(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(false);
      expect(response.message).toContain("not authorized");
    });
  });

  describe("Eligibility criteria validation", () => {
    beforeEach(() => {
      // Setup common stubs for the prerequisites
      Program.findById = jest.fn().mockResolvedValue({
        _id: "program123",
        status: "Open",
      });

      Usager.findById = jest.fn().mockResolvedValue({
        _id: "usager123",
        user_id: ["user123"],
        function: "Developer",
        toObject: () => ({
          _id: "usager123",
          user_id: ["user123"],
          function: "Developer",
        }),
      });

      User.findOne = jest.fn().mockResolvedValue({
        _id: "user123",
        email: "test@example.com",
        mobile_no: "1234567890",
        toObject: () => ({
          _id: "user123",
          email: "test@example.com",
          mobile_no: "1234567890",
        }),
      });

      Project.findById = jest.fn().mockResolvedValue({
        _id: "project123",
        usagerId: "usager123",
        toString: function () {
          return this.usagerId;
        },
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

      CriteriaEligibility.find = jest.fn().mockResolvedValue(criteria);

      await candidaterController(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(false);
      expect(response.message).toContain("criteria are not met");
      expect(response.errors).toBeInstanceOf(Array);
      expect(response.errors.length).toBe(1);
      expect(response.errors[0].field).toBe("Required Field");
    });

    it("should return 400 if participant already exists", async () => {
      // Setup eligibility criteria that passes validation
      CriteriaEligibility.find = jest.fn().mockResolvedValue([]);

      // Stub Participant.findOne to return an existing participant
      Participant.findOne = jest.fn().mockResolvedValue({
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
      // Setup common stubs for the prerequisites
      Program.findById = jest.fn().mockResolvedValue({
        _id: "program123",
        status: "Open",
      });

      Usager.findById = jest.fn().mockResolvedValue({
        _id: "usager123",
        user_id: ["user123"],
        function: "Developer",
        toObject: () => ({
          _id: "usager123",
          user_id: ["user123"],
          function: "Developer",
        }),
      });

      User.findOne = jest.fn().mockResolvedValue({
        _id: "user123",
        email: "test@example.com",
        mobile_no: "1234567890",
        toObject: () => ({
          _id: "user123",
          email: "test@example.com",
          mobile_no: "1234567890",
        }),
      });

      Project.findById = jest.fn().mockResolvedValue({
        _id: "project123",
        usagerId: "usager123",
        toString: function () {
          return this.usagerId;
        },
      });

      // Setup eligibility criteria that passes validation
      CriteriaEligibility.find = jest.fn().mockResolvedValue([]);

      // No existing participant
      Participant.findOne = jest.fn().mockResolvedValue(null);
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

      // Mock the chain of method calls for PhaseProgram.find
      PhaseProgram.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnValue({
          populate: jest.fn().mockReturnValue({
            populate: jest.fn().mockResolvedValue(mockPhases),
          }),
        }),
      });

      // Prepare the mock for Participant.prototype.save
      const mockParticipantSave = jest.fn().mockImplementation(function () {
        this._id = "newParticipant123";
        return Promise.resolve(this);
      });

      // Assign the mock to the save method of Participant prototype
      Participant.prototype.save = mockParticipantSave;

      // Prepare the mock for ProgramProject.prototype.save
      const mockProgramProjectSave = jest.fn().mockImplementation(function () {
        this._id = "newProgramProject123";
        return Promise.resolve(this);
      });

      // Assign the mock to the save method of ProgramProject prototype
      ProgramProject.prototype.save = mockProgramProjectSave;

      // Mock the Program.findByIdAndUpdate method
      Program.findByIdAndUpdate = jest.fn().mockResolvedValue({
        _id: "program123",
        usagers: ["usager123"],
      });

      await candidaterController(req, res);

      // Verify participant was saved
      expect(mockParticipantSave).toHaveBeenCalled();

      // Verify program project was saved
      expect(mockProgramProjectSave).toHaveBeenCalled();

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

    it("should handle errors during the application process", async () => {
      // Mock PhaseProgram.find chain
      PhaseProgram.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnValue({
          populate: jest.fn().mockReturnValue({
            populate: jest.fn().mockResolvedValue([]),
          }),
        }),
      });

      // Make save succeed but update fail
      Participant.prototype.save = jest.fn().mockResolvedValue({});
      ProgramProject.prototype.save = jest.fn().mockResolvedValue({});

      // Force an error
      Program.findByIdAndUpdate = jest
        .fn()
        .mockRejectedValue(new Error("Database error"));

      await candidaterController(req, res);

      // Verify error response
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(false);
      expect(response.message).toContain("error occurred");
      expect(response.error).toContain("Database error");
    });
  });
});
