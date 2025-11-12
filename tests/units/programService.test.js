const mockProgramModel = {
  find: jest.fn(),
  countDocuments: jest.fn(),
};

const mockInstitutionModel = {
  find: jest.fn(),
};

jest.mock("../../repositories/ProgramRepository");
jest.mock("../../repositories/InstitutionRepository");
jest.mock("../../services/ProgramImprintService");
jest.mock("../../models/Program", () => mockProgramModel);
jest.mock("../../models/Institution", () => mockInstitutionModel);
jest.mock("../../logger", () => ({
  error: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn(),
}));

const logger = require("../../logger");
const ProgramService = require("../../services/ProgramService.js");
const programRepository = require("../../repositories/ProgramRepository");
const institutionRepository = require("../../repositories/InstitutionRepository");
const programImprintService = require("../../services/ProgramImprintService");
const Program = require("../../models/Program");
const Institution = require("../../models/Institution");
const { ObjectId } = require("mongodb");

describe("ProgramService", () => {
  describe("ProgramService - create", () => {
    const mockInstitution = { _id: "6675cc8228464981b4cbc539" };

    beforeEach(() => {
      institutionRepository.findById.mockResolvedValue(mockInstitution);
      institutionRepository.findByName.mockResolvedValue({
        _id: mockInstitution._id,
      });
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it("create program success", async () => {
      const payload = {
        name: "Program A",
        institutionId: mockInstitution._id,
        imprintIds: ["123", "456"],
        targetInstitutionId: "Nothing",
      };

      const mockProgram = { _id: "program1", ...payload };

      institutionRepository.findByName.mockResolvedValue(mockInstitution);
      programRepository.findOneByName.mockResolvedValue(null);
      programRepository.save.mockResolvedValue(mockProgram);
      programImprintService.create.mockResolvedValue();

      const result = await ProgramService.create(payload);

      expect(result).toEqual(mockProgram);
      expect(institutionRepository.findById).toHaveBeenCalledWith(
        payload.institutionId
      );
      expect(institutionRepository.findByName).toHaveBeenCalledWith(
        expect.any(String)
      );
      expect(programRepository.findOneByName).toHaveBeenCalledWith(
        payload.name
      );
      expect(programRepository.save).toHaveBeenCalledWith({
        ...payload,
        targetInstitutionId: mockInstitution._id,
      });
      expect(programImprintService.create).toHaveBeenCalledTimes(
        payload.imprintIds.length
      );
    });

    it("Not program Exist", async () => {
      const payload = {
        name: "Program A",
        institutionId: mockInstitution._id,
        imprintIds: [],
      };

      programRepository.findOneByName.mockResolvedValue({});

      await expect(ProgramService.create(payload)).rejects.toThrow(
        "Program already exists"
      );
    });

    it("Not Institution Existe", async () => {
      const payload = {
        name: "Program A",
        institutionId: "invalid_id",
        imprintIds: [],
      };

      institutionRepository.findById.mockResolvedValue(null);

      await expect(ProgramService.create(payload)).rejects.toThrow(
        "Institution not found"
      );
      expect(institutionRepository.findById).toHaveBeenCalledWith(
        payload.institutionId
      );
      expect(programRepository.findOneByName).not.toHaveBeenCalled();
    });
  });

  describe("update", () => {
    it("should update a program", async () => {
      const id = "program1";
      const payload = { name: "Updated Program" };

      programRepository.updateOne.mockResolvedValue({ _id: id, ...payload });

      const result = await ProgramService.update(id, payload);

      expect(programRepository.updateOne).toHaveBeenCalledWith(id, payload);
      expect(result).toEqual({ _id: id, ...payload });
    });
  });

  describe("getAll", () => {
    it("should retrieve all programs", async () => {
      const mockPrograms = [{ _id: "program1" }, { _id: "program2" }];
      programRepository.find.mockResolvedValue(mockPrograms);

      const result = await ProgramService.getAll();

      expect(programRepository.find).toHaveBeenCalled();
      expect(result).toEqual(mockPrograms);
    });
  });

  describe("getByName", () => {
    it("should retrieve a program by name", async () => {
      const name = "Program A";
      const mockProgram = { _id: "program1", name };
      programRepository.findOneByName.mockResolvedValue(mockProgram);

      const result = await ProgramService.getByName(name);

      expect(programRepository.findOneByName).toHaveBeenCalledWith(name);
      expect(result).toEqual(mockProgram);
    });
  });

  describe("listProgramsByInstitutionWithoutPagination", () => {
    it("should retrieve programs by institution without pagination", async () => {
      const institutionId = "institution1";
      const mockPrograms = [{ _id: "program1" }, { _id: "program2" }];
      programRepository.findByInstitutionWithoutPagination.mockResolvedValue(
        mockPrograms
      );

      const result =
        await ProgramService.listProgramsByInstitutionWithoutPagination(
          institutionId
        );

      expect(
        programRepository.findByInstitutionWithoutPagination
      ).toHaveBeenCalledWith(institutionId);
      expect(result).toEqual(mockPrograms);
    });
  });

  const { ObjectId } = require("mongodb");

  describe("archivedProgram", () => {
    it("should archive a program", async () => {
      const id = "program1";

      programRepository.archiveProgram.mockResolvedValue({
        _id: id,
        archived: true,
      });

      const result = await ProgramService.archivedProgram(id);

      expect(programRepository.archiveProgram).toHaveBeenCalledWith(id);
      expect(result).toEqual({ _id: id, archived: true });
    });
  });
});
