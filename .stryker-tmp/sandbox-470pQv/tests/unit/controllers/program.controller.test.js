// @ts-nocheck
const mongoose = require("mongoose");

// Import models
const Program = require("../../../models/Program");
const User = require("../../../models/User");
const Usager = require("../../../models/Usager");
const CriteriaEligibility = require("../../../models/CriteriaEligibility");
const PhaseProgram = require("../../../models/PhaseProgram");

// Import controller
const programController = require("../../../controllers/program.controller");

// Mock the logger to prevent console output during tests
jest.mock("../../../logger", () => ({
  error: jest.fn(),
  info: jest.fn(),
  debug: jest.fn(),
  warn: jest.fn(),
}));

describe("Program Controller", () => {
  let req, res;

  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();

    req = {};
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
  });

  describe("getEligibilityCriteria", () => {
    beforeEach(() => {
      req = {
        params: {
          programId: "program123",
        },
        query: {
          userId: "user123",
        },
      };
    });

    it("should return 404 when program is not found", async () => {
      // Stub Program.findById to return null
      Program.findById = jest.fn().mockResolvedValue(null);

      await programController.getEligibilityCriteria(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(false);
      expect(response.message).toContain("not found");
    });

    it("should return empty criteria list when no criteria exist", async () => {
      // Stub Program.findById to return a program
      Program.findById = jest.fn().mockResolvedValue({
        _id: "program123",
        name: "Test Program",
      });

      // Stub CriteriaEligibility.find to return empty array
      CriteriaEligibility.find = jest.fn().mockReturnValue({
        populate: jest.fn().mockResolvedValue([]),
      });

      await programController.getEligibilityCriteria(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(true);
      expect(response.message).toContain("No eligibility criteria");
      expect(response.criteria).toEqual([]);
    });

    it("should include user data when userId is provided", async () => {
      // Stub Program.findById to return a program
      Program.findById = jest.fn().mockResolvedValue({
        _id: "program123",
        name: "Test Program",
      });

      // Stub CriteriaEligibility.find to return criteria
      const mockCriteria = [
        {
          _id: "criteria1",
          name: "Test Criteria",
          description: "Description of criteria",
          validationRules: [
            {
              type: "REQUIRED",
              errorMessage: "This field is required",
            },
          ],
          standardFieldId: {
            _id: "field1",
            name: "gender",
            type: "SELECT",
            description: "Gender selection",
            options: ["MALE", "FEMALE", "OTHER"],
          },
        },
      ];

      CriteriaEligibility.find = jest.fn().mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockCriteria),
      });

      // Stub User.findById to return a user
      User.findById = jest.fn().mockResolvedValue({
        _id: "user123",
        email: "test@example.com",
        gender: "MALE",
        toObject: () => ({
          _id: "user123",
          email: "test@example.com",
          gender: "MALE",
        }),
      });

      // Stub Usager.findOne to return a usager
      Usager.findOne = jest.fn().mockResolvedValue({
        _id: "usager123",
        user_id: ["user123"],
        function: "Developer",
        toObject: () => ({
          _id: "usager123",
          user_id: ["user123"],
          function: "Developer",
        }),
      });

      await programController.getEligibilityCriteria(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(true);
      expect(response.criteria).toHaveLength(1);

      // Verify user value is included
      const criteria = response.criteria[0];
      expect(criteria.fieldName).toBe("gender");
      expect(criteria.userValue).toBe("MALE");
      expect(criteria.isPreFilled).toBe(true);
    });

    it("should handle errors gracefully", async () => {
      // Force an error
      Program.findById = jest
        .fn()
        .mockRejectedValue(new Error("Database error"));

      await programController.getEligibilityCriteria(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(false);
      expect(response.message).toContain("error occurred");
      expect(response.error).toContain("Database error");
    });
  });

  describe("getProgramPhases", () => {
    beforeEach(() => {
      req = {
        params: {
          programId: "program123",
        },
      };
    });

    it("should return 404 when program is not found", async () => {
      // Stub Program.findById to return null
      Program.findById = jest.fn().mockResolvedValue(null);

      await programController.getProgramPhases(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(false);
      expect(response.message).toContain("not found");
    });

    it("should return empty phases list when no phases exist", async () => {
      // Stub Program.findById to return a program
      Program.findById = jest.fn().mockResolvedValue({
        _id: "program123",
        name: "Test Program",
      });

      // Stub PhaseProgram.find to return empty array
      PhaseProgram.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnValue({
          populate: jest.fn().mockReturnValue({
            populate: jest.fn().mockResolvedValue([]),
          }),
        }),
      });

      await programController.getProgramPhases(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(true);
      expect(response.message).toContain("No phases");
      expect(response.phases).toEqual([]);
    });

    it("should return formatted phases and steps", async () => {
      // Stub Program.findById to return a program
      Program.findById = jest.fn().mockResolvedValue({
        _id: "program123",
        name: "Test Program",
      });

      // Create mock phases with steps
      const mockPhases = [
        {
          _id: "phase1",
          phaseId: {
            _id: "phaseType1",
            name: "Application Phase",
            description: "Initial application",
          },
          startDate: new Date("2023-01-01"),
          endDate: new Date("2023-02-01"),
          status: "Current Phase",
          order: 1,
          steps: [
            {
              stepId: {
                _id: "stepType1",
                name: "Form Submission",
                description: "Submit application form",
              },
              startDate: new Date("2023-01-01"),
              endDate: new Date("2023-01-15"),
              status: "In Progress",
              description: "Submit your application",
            },
          ],
        },
      ];

      // Stub PhaseProgram.find to return the mock phases
      PhaseProgram.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnValue({
          populate: jest.fn().mockReturnValue({
            populate: jest.fn().mockResolvedValue(mockPhases),
          }),
        }),
      });

      await programController.getProgramPhases(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(true);
      expect(response.phases).toHaveLength(1);

      // Verify phase format
      const phase = response.phases[0];
      expect(phase.phaseName).toBe("Application Phase");
      expect(phase.status).toBe("Current Phase");
      expect(phase.steps).toHaveLength(1);

      // Verify step format
      const step = phase.steps[0];
      expect(step.stepName).toBe("Form Submission");
      expect(step.description).toBe("Submit your application");
      expect(step.status).toBe("In Progress");
    });

    it("should handle errors gracefully", async () => {
      // Force an error
      Program.findById = jest
        .fn()
        .mockRejectedValue(new Error("Database error"));

      await programController.getProgramPhases(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledTimes(1);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(false);
      expect(response.message).toContain("error occurred");
      expect(response.error).toContain("Database error");
    });
  });
});
