// @ts-nocheck
const PhaseService = require("../../services/PhaseService");
const phaseRepository = require("../../repositories/PhaseRepository");
const logger = require("../../logger");
const CustomError = require("../../exceptions/CustomError");
const PhaseNotFoundError = require("../../exceptions/phase/PhaseNotFoundError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");
const InvalidPhaseIdError = require("../../exceptions/phase/InvalidPhaseIdError");

// Mocking dependencies
jest.mock("../../repositories/PhaseRepository");
jest.mock("../../logger");

describe("PhaseService", () => {
  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();
  });

  describe("createPhase", () => {
    it("should create a phase successfully", async () => {
      // Test data
      const phaseData = {
        name: "Test Phase",
      };

      const createdPhase = {
        _id: "507f1f77bcf86cd799439001",
        ...phaseData,
      };

      // Configure mocks
      phaseRepository.create.mockResolvedValue(createdPhase);

      // Execute test
      const result = await PhaseService.createPhase(phaseData);

      // Assertions
      expect(phaseRepository.create).toHaveBeenCalledWith(phaseData);
      expect(result).toEqual(createdPhase);
      expect(logger.info).toHaveBeenCalledWith(
        `Creating new phase with name: ${phaseData.name}`
      );
      expect(logger.info).toHaveBeenCalledWith(
        `Phase created successfully with ID: ${createdPhase._id}`
      );
    });

    it("should propagate error when creating a phase", async () => {
      // Test data
      const phaseData = {
        name: "Test Phase",
      };

      const error = new Error("Creation error");

      // Configure mocks
      phaseRepository.create.mockRejectedValue(error);

      // Execute and assert
      await expect(PhaseService.createPhase(phaseData)).rejects.toThrow(error);
      expect(logger.error).toHaveBeenCalledWith(
        `Error creating phase: ${error.message}`
      );
    });
  });

  describe("getPhaseById", () => {
    it("should retrieve a phase by ID successfully", async () => {
      // Test data
      const phaseId = "507f1f77bcf86cd799439001";
      const phase = {
        _id: phaseId,
        name: "Test Phase",
      };

      // Configure mocks
      phaseRepository.findById.mockResolvedValue(phase);

      // Execute test
      const result = await PhaseService.getPhaseById(phaseId);

      // Assertions
      expect(phaseRepository.findById).toHaveBeenCalledWith(phaseId);
      expect(result).toEqual(phase);
      expect(logger.info).toHaveBeenCalledWith(
        `Getting phase by ID: ${phaseId}`
      );
    });

    it("should reject with InvalidPhaseIdError for an invalid phase ID", async () => {
      // Test data
      const phaseId = "invalid_id";

      // Execute and assert
      await expect(PhaseService.getPhaseById(phaseId)).rejects.toThrow(
        CustomError
      );
      expect(phaseRepository.findById).not.toHaveBeenCalled();
      expect(logger.error).toHaveBeenCalledWith(`Invalid phase ID: ${phaseId}`);
    });

    it("should reject with PhaseNotFoundError if phase is not found", async () => {
      // Test data
      const phaseId = "507f1f77bcf86cd799439001";

      // Configure mocks
      phaseRepository.findById.mockResolvedValue(null);

      // Execute and assert
      await expect(PhaseService.getPhaseById(phaseId)).rejects.toThrow(
        PhaseNotFoundError
      );
      expect(phaseRepository.findById).toHaveBeenCalledWith(phaseId);
      expect(logger.warn).toHaveBeenCalledWith(
        `Phase not found with ID: ${phaseId}`
      );
    });
  });

  describe("getAllPhases", () => {
    it("should retrieve all phases successfully", async () => {
      // Test data
      const phases = [
        { _id: "507f1f77bcf86cd799439001", name: "Phase 1" },
        { _id: "507f1f77bcf86cd799439002", name: "Phase 2" },
      ];

      // Configure mocks
      phaseRepository.findAll.mockResolvedValue(phases);

      // Execute test
      const result = await PhaseService.getAllPhases();

      // Assertions
      expect(phaseRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual(phases);
      expect(logger.info).toHaveBeenCalledWith("Getting all phases");
    });

    it("should propagate error when retrieving all phases", async () => {
      // Test data
      const error = new Error("Retrieval error");

      // Configure mocks
      phaseRepository.findAll.mockRejectedValue(error);

      // Execute and assert
      await expect(PhaseService.getAllPhases()).rejects.toThrow(error);
      expect(logger.error).toHaveBeenCalledWith(
        `Error getting all phases: ${error.message}`
      );
    });
  });

  describe("updatePhase", () => {
    it("should update a phase successfully", async () => {
      // Test data
      const phaseId = "507f1f77bcf86cd799439001";
      const updateData = {
        name: "Updated Phase",
      };
      const existingPhase = {
        _id: phaseId,
        name: "Original Phase",
      };
      const updatedPhase = {
        _id: phaseId,
        name: "Updated Phase",
      };

      // Configure mocks
      phaseRepository.findById.mockResolvedValue(existingPhase);
      phaseRepository.update.mockResolvedValue(updatedPhase);

      // Execute test
      const result = await PhaseService.updatePhase(phaseId, updateData);

      // Assertions
      expect(phaseRepository.findById).toHaveBeenCalledWith(phaseId);
      expect(phaseRepository.update).toHaveBeenCalledWith(phaseId, updateData);
      expect(result).toEqual(updatedPhase);
      expect(logger.info).toHaveBeenCalledWith(
        `Updating phase with ID: ${phaseId}`
      );
      expect(logger.info).toHaveBeenCalledWith(
        `Phase updated successfully: ${updatedPhase._id}`
      );
    });

    it("should reject with InvalidPhaseIdError for an invalid phase ID", async () => {
      // Test data
      const phaseId = "invalid_id";
      const updateData = {
        name: "Updated Phase",
      };

      // Execute and assert
      await expect(
        PhaseService.updatePhase(phaseId, updateData)
      ).rejects.toThrow(CustomError);
      expect(phaseRepository.findById).not.toHaveBeenCalled();
      expect(phaseRepository.update).not.toHaveBeenCalled();
      expect(logger.error).toHaveBeenCalledWith(`Invalid phase ID: ${phaseId}`);
    });

    it("should reject with PhaseNotFoundError if phase to update is not found", async () => {
      // Test data
      const phaseId = "507f1f77bcf86cd799439001";
      const updateData = {
        name: "Updated Phase",
      };

      // Configure mocks
      phaseRepository.findById.mockResolvedValue(null);

      // Execute and assert
      await expect(
        PhaseService.updatePhase(phaseId, updateData)
      ).rejects.toThrow(PhaseNotFoundError);
      expect(phaseRepository.findById).toHaveBeenCalledWith(phaseId);
      expect(phaseRepository.update).not.toHaveBeenCalled();
      expect(logger.warn).toHaveBeenCalledWith(
        `Phase not found for update with ID: ${phaseId}`
      );
    });
  });

  describe("deletePhase", () => {
    it("should delete a phase successfully", async () => {
      // Test data
      const phaseId = "507f1f77bcf86cd799439001";
      const existingPhase = {
        _id: phaseId,
        name: "Phase to delete",
      };

      // Configure mocks
      phaseRepository.findById.mockResolvedValue(existingPhase);
      phaseRepository.delete.mockResolvedValue({ deletedCount: 1 });

      // Execute test
      const result = await PhaseService.deletePhase(phaseId);

      // Assertions
      expect(phaseRepository.findById).toHaveBeenCalledWith(phaseId);
      expect(phaseRepository.delete).toHaveBeenCalledWith(phaseId);
      expect(result).toEqual({
        success: true,
        message: "Phase deleted successfully",
      });
      expect(logger.info).toHaveBeenCalledWith(
        `Deleting phase with ID: ${phaseId}`
      );
      expect(logger.info).toHaveBeenCalledWith(
        `Phase deleted successfully: ${phaseId}`
      );
    });

    it("should reject with InvalidPhaseIdError for an invalid phase ID", async () => {
      // Test data
      const phaseId = "invalid_id";

      // Execute and assert
      await expect(PhaseService.deletePhase(phaseId)).rejects.toThrow(
        CustomError
      );
      expect(phaseRepository.findById).not.toHaveBeenCalled();
      expect(phaseRepository.delete).not.toHaveBeenCalled();
      expect(logger.error).toHaveBeenCalledWith(`Invalid phase ID: ${phaseId}`);
    });

    it("should reject with PhaseNotFoundError if phase to delete is not found", async () => {
      // Test data
      const phaseId = "507f1f77bcf86cd799439001";

      // Configure mocks
      phaseRepository.findById.mockResolvedValue(null);

      // Execute and assert
      await expect(PhaseService.deletePhase(phaseId)).rejects.toThrow(
        PhaseNotFoundError
      );
      expect(phaseRepository.findById).toHaveBeenCalledWith(phaseId);
      expect(phaseRepository.delete).not.toHaveBeenCalled();
      expect(logger.warn).toHaveBeenCalledWith(
        `Phase not found for deletion with ID: ${phaseId}`
      );
    });
  });
});
