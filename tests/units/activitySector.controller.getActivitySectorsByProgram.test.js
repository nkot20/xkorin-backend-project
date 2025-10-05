const activitySectorController = require("../../controllers/activitySector.controller");
const activitySectorService = require("../../services/ActivitySectorService");
const ActivitySectorsByProgramFetchFailedError = require("../../exceptions/activitySector/ActivitySectorsByProgramFetchFailedError");
const ProgramNotFoundError = require("../../exceptions/programs/ProgramNotFoundError");
const GeneralInternalServerError = require("../../exceptions/GeneralInternalServerError");
const mongoose = require("mongoose");

// Mock the service and logger
jest.mock("../../services/ActivitySectorService");
jest.mock("../../logger");

describe("ActivitySectorController - getActivitySectorsByProgram", () => {
  let req, res;

  beforeEach(() => {
    jest.clearAllMocks();
    
    req = {
      params: {},
      lang: "fr",
    };
    
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
  });

  const mockProgramId = new mongoose.Types.ObjectId();

  describe("Success cases", () => {
    test("should return activity sectors with count for valid program", async () => {
      const mockActivitySectors = [
        {
          _id: new mongoose.Types.ObjectId(),
          "ACTIVITY_SECTOR.Title.fr": "Technologie",
          "ACTIVITY_SECTOR.Title.en": "Technology",
          number: 5,
        },
        {
          _id: new mongoose.Types.ObjectId(),
          "ACTIVITY_SECTOR.Title.fr": "Commerce",
          "ACTIVITY_SECTOR.Title.en": "Commerce",
          number: 3,
        },
      ];

      req.params.programId = mockProgramId.toString();
      activitySectorService.getActivitySectorsByProgram.mockResolvedValue(mockActivitySectors);

      await activitySectorController.getActivitySectorsByProgram(req, res);

      expect(activitySectorService.getActivitySectorsByProgram).toHaveBeenCalledWith(
        mockProgramId.toString()
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Activity sectors by program retrieved successfully",
        data: mockActivitySectors,
      });
    });

    test("should return empty array when program has no activity sectors", async () => {
      req.params.programId = mockProgramId.toString();
      activitySectorService.getActivitySectorsByProgram.mockResolvedValue([]);

      await activitySectorController.getActivitySectorsByProgram(req, res);

      expect(activitySectorService.getActivitySectorsByProgram).toHaveBeenCalledWith(
        mockProgramId.toString()
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Activity sectors by program retrieved successfully",
        data: [],
      });
    });
  });

  describe("Validation errors", () => {
    test("should return 400 when programId is missing", async () => {
      req.params = {};

      await activitySectorController.getActivitySectorsByProgram(req, res);

      expect(activitySectorService.getActivitySectorsByProgram).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        code: "MISSING_PARAMETER",
        message: "Program ID is required",
      });
    });

    test("should return 400 when programId is invalid ObjectId", async () => {
      req.params.programId = "invalid-object-id";

      await activitySectorController.getActivitySectorsByProgram(req, res);

      expect(activitySectorService.getActivitySectorsByProgram).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        code: "INVALID_PROGRAM_ID",
        message: "Invalid program ID format",
      });
    });
  });

  describe("Service error handling", () => {
    test("should handle ProgramNotFoundError", async () => {
      req.params.programId = mockProgramId.toString();
      const error = new ProgramNotFoundError();
      activitySectorService.getActivitySectorsByProgram.mockRejectedValue(error);

      await activitySectorController.getActivitySectorsByProgram(req, res);

      expect(activitySectorService.getActivitySectorsByProgram).toHaveBeenCalledWith(
        mockProgramId.toString()
      );
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        code: "PROGRAM_NOT_FOUND",
        message: "Programme non trouvé",
      });
    });

    test("should handle ActivitySectorsByProgramFetchFailedError", async () => {
      req.params.programId = mockProgramId.toString();
      const error = new ActivitySectorsByProgramFetchFailedError();
      activitySectorService.getActivitySectorsByProgram.mockRejectedValue(error);

      await activitySectorController.getActivitySectorsByProgram(req, res);

      expect(activitySectorService.getActivitySectorsByProgram).toHaveBeenCalledWith(
        mockProgramId.toString()
      );
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        code: "ACTIVITY_SECTORS_BY_PROGRAM_FETCH_FAILED",
        message: "Erreur lors de la récupération des secteurs d'activité du programme",
      });
    });

    test("should handle unexpected errors", async () => {
      req.params.programId = mockProgramId.toString();
      const error = new Error("Unexpected error");
      activitySectorService.getActivitySectorsByProgram.mockRejectedValue(error);

      await activitySectorController.getActivitySectorsByProgram(req, res);

      expect(activitySectorService.getActivitySectorsByProgram).toHaveBeenCalledWith(
        mockProgramId.toString()
      );
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        code: "GENERAL_INTERNAL_SERVER_ERROR",
        message: expect.any(String),
      });
    });
  });

  describe("Language support", () => {
    test("should use English messages when lang is en", async () => {
      req.params.programId = mockProgramId.toString();
      req.lang = "en";
      const error = new ProgramNotFoundError();
      activitySectorService.getActivitySectorsByProgram.mockRejectedValue(error);

      await activitySectorController.getActivitySectorsByProgram(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        code: "PROGRAM_NOT_FOUND",
        message: "Program not found",
      });
    });

    test("should default to French when no lang specified", async () => {
      req.params.programId = mockProgramId.toString();
      req.lang = undefined;
      const error = new ProgramNotFoundError();
      activitySectorService.getActivitySectorsByProgram.mockRejectedValue(error);

      await activitySectorController.getActivitySectorsByProgram(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        code: "PROGRAM_NOT_FOUND",
        message: "Programme non trouvé",
      });
    });
  });
}); 