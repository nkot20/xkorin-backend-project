// @ts-nocheck
const StepService = require("../../services/StepService");
const stepRepository = require("../../repositories/StepRepository");
const StepNotFoundError = require("../../exceptions/step/StepNotFoundError");
const CustomError = require("../../exceptions/CustomError");
const logger = require("../../logger");

// Mock dependencies
jest.mock("../../repositories/StepRepository");
jest.mock("../../logger");

describe("StepService", () => {
  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();
  });

  describe("createStep", () => {
    it("should create a step successfully", async () => {
      // Test data
      const stepData = {
        name: "Test Step",
        phaseId: "507f1f77bcf86cd799439001",
      };

      const createdStep = {
        _id: "507f1f77bcf86cd799439002",
        name: "Test Step",
        phaseId: "507f1f77bcf86cd799439001",
      };

      // Configure mock
      stepRepository.create.mockResolvedValue(createdStep);

      // Execute test
      const result = await StepService.createStep(stepData);

      // Assertions
      expect(stepRepository.create).toHaveBeenCalledWith(stepData);
      expect(result).toEqual(createdStep);
      expect(logger.info).toHaveBeenCalledTimes(2);
    });

    it("should reject with an error if phaseId is invalid", async () => {
      // Test data with invalid phaseId
      const stepData = {
        name: "Test Step",
        phaseId: "invalid_id",
      };

      // Execute and assert
      await expect(StepService.createStep(stepData)).rejects.toThrow(
        CustomError
      );
      expect(stepRepository.create).not.toHaveBeenCalled();
    });

    it("should propagate repository errors", async () => {
      // Test data
      const stepData = {
        name: "Test Step",
        phaseId: "507f1f77bcf86cd799439001",
      };

      const error = new Error("Database error");

      // Configure mock to reject
      stepRepository.create.mockRejectedValue(error);

      // Execute and assert
      await expect(StepService.createStep(stepData)).rejects.toThrow(error);
      expect(logger.error).toHaveBeenCalled();
    });
  });

  describe("getStepById", () => {
    it("should retrieve a step by ID successfully", async () => {
      // Test data
      const stepId = "507f1f77bcf86cd799439002";
      const step = {
        _id: stepId,
        name: "Test Step",
        phaseId: "507f1f77bcf86cd799439001",
      };

      // Configure mock
      stepRepository.findById.mockResolvedValue(step);

      // Execute test
      const result = await StepService.getStepById(stepId);

      // Assertions
      expect(stepRepository.findById).toHaveBeenCalledWith(stepId);
      expect(result).toEqual(step);
    });

    it("should reject with an error if ID is invalid", async () => {
      await expect(StepService.getStepById("invalid_id")).rejects.toThrow(
        CustomError
      );
      expect(stepRepository.findById).not.toHaveBeenCalled();
    });

    it("should reject with StepNotFoundError if step not found", async () => {
      // Configure mock to return null (step not found)
      stepRepository.findById.mockResolvedValue(null);

      await expect(
        StepService.getStepById("507f1f77bcf86cd799439002")
      ).rejects.toThrow(StepNotFoundError);
    });
  });

  describe("getStepsByPhaseId", () => {
    it("should retrieve all steps for a phase successfully", async () => {
      // Test data
      const phaseId = "507f1f77bcf86cd799439001";
      const steps = [
        { _id: "507f1f77bcf86cd799439002", name: "Step 1", phaseId },
        { _id: "507f1f77bcf86cd799439003", name: "Step 2", phaseId },
      ];

      // Configure mock
      stepRepository.findByPhaseId.mockResolvedValue(steps);

      // Execute test
      const result = await StepService.getStepsByPhaseId(phaseId);

      // Assertions
      expect(stepRepository.findByPhaseId).toHaveBeenCalledWith(phaseId);
      expect(result).toEqual(steps);
    });

    it("should reject with an error if phaseId is invalid", async () => {
      await expect(StepService.getStepsByPhaseId("invalid_id")).rejects.toThrow(
        CustomError
      );
      expect(stepRepository.findByPhaseId).not.toHaveBeenCalled();
    });
  });

  describe("getAllSteps", () => {
    it("should retrieve all steps successfully", async () => {
      // Test data
      const steps = [
        {
          _id: "507f1f77bcf86cd799439002",
          name: "Step 1",
          phaseId: "507f1f77bcf86cd799439001",
        },
        {
          _id: "507f1f77bcf86cd799439003",
          name: "Step 2",
          phaseId: "507f1f77bcf86cd799439001",
        },
      ];

      // Configure mock
      stepRepository.findAll.mockResolvedValue(steps);

      // Execute test
      const result = await StepService.getAllSteps();

      // Assertions
      expect(stepRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual(steps);
    });
  });

  describe("updateStep", () => {
    it("should update a step successfully", async () => {
      // Test data
      const stepId = "507f1f77bcf86cd799439002";
      const updateData = { name: "Updated Step" };
      const existingStep = {
        _id: stepId,
        name: "Test Step",
        phaseId: "507f1f77bcf86cd799439001",
      };
      const updatedStep = {
        _id: stepId,
        name: "Updated Step",
        phaseId: "507f1f77bcf86cd799439001",
      };

      // Configure mocks
      stepRepository.findById.mockResolvedValue(existingStep);
      stepRepository.update.mockResolvedValue(updatedStep);

      // Execute test
      const result = await StepService.updateStep(stepId, updateData);

      // Assertions
      expect(stepRepository.findById).toHaveBeenCalledWith(stepId);
      expect(stepRepository.update).toHaveBeenCalledWith(stepId, updateData);
      expect(result).toEqual(updatedStep);
    });

    it("should reject with an error if ID is invalid", async () => {
      await expect(StepService.updateStep("invalid_id", {})).rejects.toThrow(
        CustomError
      );
      expect(stepRepository.findById).not.toHaveBeenCalled();
      expect(stepRepository.update).not.toHaveBeenCalled();
    });

    it("should reject with StepNotFoundError if step not found", async () => {
      // Configure mock to return null (step not found)
      stepRepository.findById.mockResolvedValue(null);

      await expect(
        StepService.updateStep("507f1f77bcf86cd799439002", {})
      ).rejects.toThrow(StepNotFoundError);
      expect(stepRepository.update).not.toHaveBeenCalled();
    });
  });

  describe("deleteStep", () => {
    it("should delete a step successfully", async () => {
      // Test data
      const stepId = "507f1f77bcf86cd799439002";
      const existingStep = {
        _id: stepId,
        name: "Test Step",
        phaseId: "507f1f77bcf86cd799439001",
      };

      // Configure mocks
      stepRepository.findById.mockResolvedValue(existingStep);
      stepRepository.delete.mockResolvedValue({ _id: stepId });

      // Execute test
      const result = await StepService.deleteStep(stepId);

      // Assertions
      expect(stepRepository.findById).toHaveBeenCalledWith(stepId);
      expect(stepRepository.delete).toHaveBeenCalledWith(stepId);
      expect(result).toEqual({
        success: true,
        message: "Step deleted successfully",
      });
    });

    it("should reject with an error if ID is invalid", async () => {
      await expect(StepService.deleteStep("invalid_id")).rejects.toThrow(
        CustomError
      );
      expect(stepRepository.findById).not.toHaveBeenCalled();
      expect(stepRepository.delete).not.toHaveBeenCalled();
    });

    it("should reject with StepNotFoundError if step not found", async () => {
      // Configure mock to return null (step not found)
      stepRepository.findById.mockResolvedValue(null);

      await expect(
        StepService.deleteStep("507f1f77bcf86cd799439002")
      ).rejects.toThrow(StepNotFoundError);
      expect(stepRepository.delete).not.toHaveBeenCalled();
    });
  });
});
