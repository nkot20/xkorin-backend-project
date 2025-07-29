// Mock the dependencies first before importing
jest.mock("../../../services/ParticipantService");
jest.mock("../../../logger", () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn()
}));

// Mock CustomError and GeneralInternalServerError
jest.mock("../../../exceptions/CustomError", () => {
  return class CustomError extends Error {
    constructor(message, status, code) {
      super(message);
      this.status = status;
      this.code = code;
    }
    getMessage(lang) {
      return this.message;
    }
  };
});

jest.mock("../../../exceptions/GeneralInternalServerError", () => {
  return class GeneralInternalServerError extends Error {
    constructor() {
      super("An internal error occurred");
      this.status = 500;
      this.code = "INTERNAL_SERVER_ERROR";
    }
    getMessage(lang) {
      return this.message;
    }
  };
});

// Now import the modules after mocking
const ParticipantController = require("../../../controllers/participant.controller");
const ParticipantService = require("../../../services/ParticipantService");
const logger = require("../../../logger");
const CustomError = require("../../../exceptions/CustomError");
const GeneralInternalServerError = require("../../../exceptions/GeneralInternalServerError");

describe("ParticipantController - getParticipantsByPhaseForProgram", () => {
  let req, res;

  beforeEach(() => {
    req = {
      params: {},
      lang: "fr",
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    jest.clearAllMocks();
    logger.info.mockClear();
    logger.error.mockClear();
  });

  describe("getParticipantsByPhaseForProgram", () => {
    const mockProgramId = "507f1f77bcf86cd799439011";
    const mockPhaseData = [
      {
        phaseId: "507f1f77bcf86cd799439012",
        phaseName: "Phase 1",
        statuses: [
          { status: "Current Phase", count: 2 },
          { status: "Locked", count: 1 },
          { status: "Completed", count: 0 }
        ],
        steps: [
          {
            stepId: "507f1f77bcf86cd799439013",
            statuses: [
              { status: "No Start", count: 0 },
              { status: "In Progress", count: 1 },
              { status: "Completed", count: 2 },
              { status: "Locked", count: 0 }
            ]
          }
        ]
      }
    ];

    it("should successfully return participants by phase for a valid program ID", async () => {
      req.params.programId = mockProgramId;
      ParticipantService.getParticipantsByPhaseForProgram.mockResolvedValue(mockPhaseData);

      await ParticipantController.getParticipantsByPhaseForProgram(req, res);

      expect(ParticipantService.getParticipantsByPhaseForProgram).toHaveBeenCalledWith(mockProgramId);
      expect(logger.info).toHaveBeenCalledWith(`Request to get participants by phase for program: ${mockProgramId}`);
      expect(logger.info).toHaveBeenCalledWith(`Phase data successfully retrieved for program: ${mockProgramId}`);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockPhaseData,
        message: `Participants retrieved by phase for program ID: ${mockProgramId}`,
      });
    });

    it("should return 400 error when program ID is missing", async () => {
      req.params.programId = undefined;

      await ParticipantController.getParticipantsByPhaseForProgram(req, res);

      expect(ParticipantService.getParticipantsByPhaseForProgram).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        code: "MISSING_PROGRAM_ID",
        message: "Program ID is required",
      });
    });

    it("should return 400 error when program ID is empty string", async () => {
      req.params.programId = "";

      await ParticipantController.getParticipantsByPhaseForProgram(req, res);

      expect(ParticipantService.getParticipantsByPhaseForProgram).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        code: "MISSING_PROGRAM_ID",
        message: "Program ID is required",
      });
    });

    it("should handle CustomError thrown by service", async () => {
      req.params.programId = mockProgramId;
      const customError = new CustomError("Program not found", 404, "PROGRAM_NOT_FOUND");
      ParticipantService.getParticipantsByPhaseForProgram.mockRejectedValue(customError);

      await ParticipantController.getParticipantsByPhaseForProgram(req, res);

      expect(logger.error).toHaveBeenCalledWith(`Error in getParticipantsByPhaseForProgram: ${customError.stack}`);
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        code: "PROGRAM_NOT_FOUND",
        message: "Program not found",
      });
    });

    it("should handle non-CustomError and return GeneralInternalServerError", async () => {
      req.params.programId = mockProgramId;
      const genericError = new Error("Database connection failed");
      ParticipantService.getParticipantsByPhaseForProgram.mockRejectedValue(genericError);

      await ParticipantController.getParticipantsByPhaseForProgram(req, res);

      expect(logger.error).toHaveBeenCalledWith(`Error in getParticipantsByPhaseForProgram: ${genericError.stack}`);
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        code: "INTERNAL_SERVER_ERROR",
        message: "An internal error occurred",
      });
    });

    it("should use default language 'fr' when req.lang is not provided", async () => {
      req.params.programId = mockProgramId;
      req.lang = undefined;
      const customError = new CustomError("Invalid ID", 400, "INVALID_ID");
      ParticipantService.getParticipantsByPhaseForProgram.mockRejectedValue(customError);

      await ParticipantController.getParticipantsByPhaseForProgram(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        code: "INVALID_ID",
        message: "Invalid ID",
      });
    });

    it("should return empty array when no phases found for program", async () => {
      req.params.programId = mockProgramId;
      ParticipantService.getParticipantsByPhaseForProgram.mockResolvedValue([]);

      await ParticipantController.getParticipantsByPhaseForProgram(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: [],
        message: `Participants retrieved by phase for program ID: ${mockProgramId}`,
      });
    });
  });
});