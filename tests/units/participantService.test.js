const ParticipantService = require("../../services/ParticipantService");
const { ParticipantStatus } = require("../../utils/enum");
const {
  ParticipantNotFoundError,
  InvalidStatusTransitionError,
} = require("../../exceptions");
const ProgramNotFoundError = require("../../exceptions/programs/ProgramNotFoundError");
const InvalidIdError = require("../../exceptions/participant/InvalidIdError");
const mongoose = require("mongoose");

jest.mock("../../models/Participant", () => {
  const ParticipantMock = function (data = {}) {
    Object.assign(this, data);
    this.save = jest.fn().mockResolvedValue(this);
  };
  ParticipantMock.findOne = jest.fn();
  ParticipantMock.findById = jest.fn();
  ParticipantMock.find = jest.fn();
  ParticipantMock.insertMany = jest.fn();
  ParticipantMock.countDocuments = jest.fn();
  ParticipantMock.aggregate = jest.fn();
  ParticipantMock.findByIdAndUpdate = jest.fn();
  return ParticipantMock;
});

jest.mock("../../models/Program", () => ({
  findById: jest.fn(),
  find: jest.fn(),
}));

jest.mock("../../models/PhaseProgram", () => ({
  find: jest.fn(),
}));

jest.mock("../../models/ProgramProject", () => ({
  find: jest.fn(),
}));

jest.mock("../../models/Exam", () => ({
  countDocuments: jest.fn(),
}));

jest.mock("../../models/User", () => ({
  findById: jest.fn(),
  find: jest.fn(),
}));

jest.mock("../../repositories/UsagerRepository", () => ({
  getUsagerById: jest.fn(),
}));

const Participant = require("../../models/Participant");
const Program = require("../../models/Program");
const PhaseProgram = require("../../models/PhaseProgram");
const ProgramProject = require("../../models/ProgramProject");
const Exam = require("../../models/Exam");
const User = require("../../models/User");
const UsagerRepository = require("../../repositories/UsagerRepository");

const VALID_PROGRAM_ID = "507f1f77bcf86cd799439011";
const VALID_PROJECT_ID = "507f1f77bcf86cd799439022";

describe("ParticipantService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.CONFIRM_ACCOUNT_LINK = "http://example.com";
    mongoose.Types.ObjectId.isValid.mockReturnValue(true);
  });

  describe("updateParticipantStatus", () => {
    it("met à jour les statuts et horodatages", async () => {
      const participant = {
        _id: "participant",
        status: ParticipantStatus.INVITED,
        save: jest.fn().mockResolvedValue(true),
      };
      Participant.findById.mockResolvedValue(participant);

      const result = await ParticipantService.updateParticipantStatus(
        "participant",
        ParticipantStatus.REGISTERED
      );

      expect(Participant.findById).toHaveBeenCalledWith("participant");
      expect(participant.status).toBe(ParticipantStatus.REGISTERED);
      expect(participant.registeredAt).toBeInstanceOf(Date);
      expect(participant.save).toHaveBeenCalled();
      expect(result).toBe(participant);
    });

    it("rejette si la transition est invalide", async () => {
      const participant = {
        _id: "participant",
        status: ParticipantStatus.COMPLETED,
        save: jest.fn(),
      };
      Participant.findById.mockResolvedValue(participant);

      await expect(
        ParticipantService.updateParticipantStatus("participant", ParticipantStatus.REGISTERED)
      ).rejects.toThrow(InvalidStatusTransitionError);
    });
  });

  describe("canUserTakeExam", () => {
    const usagerId = "user123";
    const userId = "account123";
    const email = "user@example.com";

    it("signale un accès illimité si aucun program-project", async () => {
      UsagerRepository.getUsagerById.mockResolvedValue({
        _id: usagerId,
        user_id: [{ _id: userId }],
      });
      User.findById.mockResolvedValue({ _id: userId, email });
      ProgramProject.find.mockResolvedValue([]);

      const result = await ParticipantService.canUserTakeExam(usagerId, VALID_PROJECT_ID);

      expect(result).toEqual({
        remainingEvaluations: -1,
        message: "Project not associated with any program, no evaluation limit",
      });
    });
  });

  describe("getParticipantsByPhaseForProgram", () => {
    const phases = [
      {
        phaseId: { _id: "507f1f77bcf86cd799439012", name: "Phase A" },
        status: "Current Phase",
        steps: [{ stepId: { name: "Step 1" }, status: "Completed" }],
      },
    ];

    const mockPhaseQuery = () => ({
      sort: jest.fn().mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(phases),
        }),
      }),
    });

    it("rejette les identifiants invalides", async () => {
      mongoose.Types.ObjectId.isValid.mockReturnValue(false);

      await expect(
        ParticipantService.getParticipantsByPhaseForProgram("invalid-id")
      ).rejects.toThrow(InvalidIdError);
    });

    it("rejette si le programme est introuvable", async () => {
      Program.findById.mockResolvedValue(null);

      await expect(
        ParticipantService.getParticipantsByPhaseForProgram(VALID_PROGRAM_ID)
      ).rejects.toThrow(ProgramNotFoundError);
    });
  });
});
