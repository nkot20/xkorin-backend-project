const {
  CriteriaAssessmentService,
  CriteriaNotFoundError,
  CriteriaAlreadyExistsError,
  InvalidOptionError,
  ProgramNotFoundError,
  UnauthorizedError,
} = require("../../services/CriteriaAssessmentService");

const CriteriaAssessmentRepository = require("../../repositories/CriteriaAssessmentRepository");
const OptionRepository = require("../../repositories/OptionRepository");
const ProgramRepository = require("../../repositories/ProgramRepository");
const JuryPermissions = require("../../middlewares/juryPermissions");

// Mock dependencies
jest.mock("../../repositories/CriteriaAssessmentRepository");
jest.mock("../../repositories/OptionRepository");
jest.mock("../../repositories/ProgramRepository");
jest.mock("../../middlewares/juryPermissions");
jest.mock("../../logger");

describe("CriteriaAssessmentService", () => {
  let mockCriteriaRepo;
  let mockOptionRepo;
  let mockProgramRepo;
  let mockJuryPermissions;

  const mockUserId = "64abc123def456789";
  const mockProgramId = "64abc123def456790";
  const mockOptionId = "64abc123def456791";
  const mockCriteriaId = "64abc123def456792";

  const mockProgram = {
    _id: mockProgramId,
    name: "Test Program",
    code: "TEST-2023-001",
  };

  const mockOption = {
    _id: mockOptionId,
    name: "Technical Skills",
  };

  const mockCriteria = {
    _id: mockCriteriaId,
    programId: mockProgramId,
    optionId: mockOption,
    description: "Test criteria description",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    // Setup mock repositories
    mockCriteriaRepo = new CriteriaAssessmentRepository();
    mockOptionRepo = new OptionRepository();
    mockProgramRepo = new ProgramRepository();
    mockJuryPermissions = JuryPermissions;

    // Setup default mocks
    mockJuryPermissions.isJuryPresident = jest.fn();
    mockProgramRepo.findById = jest.fn();
    mockOptionRepo.findById = jest.fn();
    mockCriteriaRepo.findByProgramId = jest.fn();
    mockCriteriaRepo.findById = jest.fn();
    mockCriteriaRepo.create = jest.fn();
    mockCriteriaRepo.update = jest.fn();
    mockCriteriaRepo.delete = jest.fn();
    mockCriteriaRepo.existsByProgramAndOption = jest.fn();
    mockCriteriaRepo.countByProgram = jest.fn();
  });

  describe("getCriteriaByProgram", () => {
    it("should successfully retrieve criteria for a program", async () => {
      // Arrange
      mockProgramRepo.findById.mockResolvedValue(mockProgram);
      mockCriteriaRepo.findByProgramId.mockResolvedValue([mockCriteria]);

      // Act
      const result = await CriteriaAssessmentService.getCriteriaByProgram(
        mockProgramId,
        mockUserId,
        "fr"
      );

      // Assert
      expect(result).toEqual({
        criteria: [mockCriteria],
        count: 1,
        program: {
          id: mockProgram._id,
          name: mockProgram.name,
          code: mockProgram.code,
        },
      });
      expect(mockProgramRepo.findById).toHaveBeenCalledWith(mockProgramId);
      expect(mockCriteriaRepo.findByProgramId).toHaveBeenCalledWith(
        mockProgramId
      );
    });

    it("should throw ProgramNotFoundError when program does not exist", async () => {
      // Arrange
      mockProgramRepo.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(
        CriteriaAssessmentService.getCriteriaByProgram(
          mockProgramId,
          mockUserId,
          "fr"
        )
      ).rejects.toThrow(ProgramNotFoundError);
    });

    it("should successfully retrieve criteria with English labels when lang is 'en'", async () => {
      // Arrange
      const criteriaWithOptions = [
        {
          ...mockCriteria,
          optionId: {
            _id: mockOptionId,
            value: 5,
            en: "Technical Skills",
            fr: "Compétences techniques",
            type: "ASSESSMENT_CRITERIA",
            position: "TOP",
          },
          toObject: () => ({
            ...mockCriteria,
            optionId: {
              _id: mockOptionId,
              value: 5,
              en: "Technical Skills",
              fr: "Compétences techniques",
              type: "ASSESSMENT_CRITERIA",
              position: "TOP",
            },
          }),
        },
      ];

      mockProgramRepo.findById.mockResolvedValue(mockProgram);
      mockCriteriaRepo.findByProgramId.mockResolvedValue(criteriaWithOptions);

      // Act
      const result = await CriteriaAssessmentService.getCriteriaByProgram(
        mockProgramId,
        mockUserId,
        "en"
      );

      // Assert
      expect(result.criteria[0].optionId.label).toBe("Technical Skills");
      expect(result.criteria[0].optionId.en).toBeUndefined();
      expect(result.criteria[0].optionId.fr).toBeUndefined();
    });

    it("should successfully retrieve criteria with French labels when lang is 'fr'", async () => {
      // Arrange
      const criteriaWithOptions = [
        {
          ...mockCriteria,
          optionId: {
            _id: mockOptionId,
            value: 5,
            en: "Technical Skills",
            fr: "Compétences techniques",
            type: "ASSESSMENT_CRITERIA",
            position: "TOP",
          },
          toObject: () => ({
            ...mockCriteria,
            optionId: {
              _id: mockOptionId,
              value: 5,
              en: "Technical Skills",
              fr: "Compétences techniques",
              type: "ASSESSMENT_CRITERIA",
              position: "TOP",
            },
          }),
        },
      ];

      mockProgramRepo.findById.mockResolvedValue(mockProgram);
      mockCriteriaRepo.findByProgramId.mockResolvedValue(criteriaWithOptions);

      // Act
      const result = await CriteriaAssessmentService.getCriteriaByProgram(
        mockProgramId,
        mockUserId,
        "fr"
      );

      // Assert
      expect(result.criteria[0].optionId.label).toBe("Compétences techniques");
      expect(result.criteria[0].optionId.en).toBeUndefined();
      expect(result.criteria[0].optionId.fr).toBeUndefined();
    });
  });

  describe("createCriteria", () => {
    const criteriaData = {
      optionId: mockOptionId,
      description: "Test criteria description",
    };

    it("should successfully create criteria when user is jury president", async () => {
      // Arrange
      mockJuryPermissions.isJuryPresident.mockResolvedValue(true);
      mockProgramRepo.findById.mockResolvedValue(mockProgram);
      mockOptionRepo.findById.mockResolvedValue(mockOption);
      mockCriteriaRepo.existsByProgramAndOption.mockResolvedValue(false);
      mockCriteriaRepo.create.mockResolvedValue(mockCriteria);

      // Act
      const result = await CriteriaAssessmentService.createCriteria(
        mockProgramId,
        criteriaData,
        mockUserId
      );

      // Assert
      expect(result).toEqual(mockCriteria);
      expect(mockJuryPermissions.isJuryPresident).toHaveBeenCalledWith(
        mockUserId,
        mockProgramId
      );
      expect(mockCriteriaRepo.create).toHaveBeenCalledWith({
        programId: mockProgramId,
        optionId: criteriaData.optionId,
        description: criteriaData.description,
      });
    });

    it("should throw UnauthorizedError when user is not jury president", async () => {
      // Arrange
      mockJuryPermissions.isJuryPresident.mockResolvedValue(false);

      // Act & Assert
      await expect(
        CriteriaAssessmentService.createCriteria(
          mockProgramId,
          criteriaData,
          mockUserId
        )
      ).rejects.toThrow(UnauthorizedError);
    });

    it("should throw ProgramNotFoundError when program does not exist", async () => {
      // Arrange
      mockJuryPermissions.isJuryPresident.mockResolvedValue(true);
      mockProgramRepo.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(
        CriteriaAssessmentService.createCriteria(
          mockProgramId,
          criteriaData,
          mockUserId
        )
      ).rejects.toThrow(ProgramNotFoundError);
    });

    it("should throw InvalidOptionError when option does not exist", async () => {
      // Arrange
      mockJuryPermissions.isJuryPresident.mockResolvedValue(true);
      mockProgramRepo.findById.mockResolvedValue(mockProgram);
      mockOptionRepo.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(
        CriteriaAssessmentService.createCriteria(
          mockProgramId,
          criteriaData,
          mockUserId
        )
      ).rejects.toThrow(InvalidOptionError);
    });

    it("should successfully create criteria even when another criteria with same option exists", async () => {
      // Arrange
      mockJuryPermissions.isJuryPresident.mockResolvedValue(true);
      mockProgramRepo.findById.mockResolvedValue(mockProgram);
      mockOptionRepo.findById.mockResolvedValue(mockOption);
      mockCriteriaRepo.create.mockResolvedValue(mockCriteria);

      // Act
      const result = await CriteriaAssessmentService.createCriteria(
        mockProgramId,
        criteriaData,
        mockUserId
      );

      // Assert
      expect(result).toEqual(mockCriteria);
      expect(mockCriteriaRepo.create).toHaveBeenCalledWith({
        programId: mockProgramId,
        optionId: criteriaData.optionId,
        description: criteriaData.description,
      });
    });
  });

  describe("updateCriteria", () => {
    const updateData = {
      description: "Updated criteria description",
    };

    it("should successfully update criteria when user is jury president", async () => {
      // Arrange
      const updatedCriteria = { ...mockCriteria, ...updateData };
      mockCriteriaRepo.findById.mockResolvedValue(mockCriteria);
      mockJuryPermissions.isJuryPresident.mockResolvedValue(true);
      mockCriteriaRepo.update.mockResolvedValue(updatedCriteria);

      // Act
      const result = await CriteriaAssessmentService.updateCriteria(
        mockCriteriaId,
        updateData,
        mockUserId
      );

      // Assert
      expect(result).toEqual(updatedCriteria);
      expect(mockJuryPermissions.isJuryPresident).toHaveBeenCalledWith(
        mockUserId,
        mockProgramId
      );
      expect(mockCriteriaRepo.update).toHaveBeenCalledWith(
        mockCriteriaId,
        updateData
      );
    });

    it("should throw CriteriaNotFoundError when criteria does not exist", async () => {
      // Arrange
      mockCriteriaRepo.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(
        CriteriaAssessmentService.updateCriteria(
          mockCriteriaId,
          updateData,
          mockUserId
        )
      ).rejects.toThrow(CriteriaNotFoundError);
    });

    it("should throw UnauthorizedError when user is not jury president", async () => {
      // Arrange
      mockCriteriaRepo.findById.mockResolvedValue(mockCriteria);
      mockJuryPermissions.isJuryPresident.mockResolvedValue(false);

      // Act & Assert
      await expect(
        CriteriaAssessmentService.updateCriteria(
          mockCriteriaId,
          updateData,
          mockUserId
        )
      ).rejects.toThrow(UnauthorizedError);
    });
  });

  describe("deleteCriteria", () => {
    it("should successfully delete criteria when user is jury president", async () => {
      // Arrange
      mockCriteriaRepo.findById.mockResolvedValue(mockCriteria);
      mockJuryPermissions.isJuryPresident.mockResolvedValue(true);
      mockCriteriaRepo.delete.mockResolvedValue({ deletedCount: 1 });

      // Act
      const result = await CriteriaAssessmentService.deleteCriteria(
        mockCriteriaId,
        mockUserId
      );

      // Assert
      expect(result).toEqual({
        success: true,
        message: "Criteria assessment deleted successfully",
        deletedCriteria: mockCriteria,
      });
      expect(mockCriteriaRepo.delete).toHaveBeenCalledWith(mockCriteriaId);
    });

    it("should throw CriteriaNotFoundError when criteria does not exist", async () => {
      // Arrange
      mockCriteriaRepo.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(
        CriteriaAssessmentService.deleteCriteria(mockCriteriaId, mockUserId)
      ).rejects.toThrow(CriteriaNotFoundError);
    });

    it("should throw UnauthorizedError when user is not jury president", async () => {
      // Arrange
      mockCriteriaRepo.findById.mockResolvedValue(mockCriteria);
      mockJuryPermissions.isJuryPresident.mockResolvedValue(false);

      // Act & Assert
      await expect(
        CriteriaAssessmentService.deleteCriteria(mockCriteriaId, mockUserId)
      ).rejects.toThrow(UnauthorizedError);
    });
  });

  describe("bulkCreateCriteria", () => {
    const criteriaArray = [
      {
        optionId: mockOptionId,
        description: "First criteria description",
      },
      {
        optionId: "64abc123def456793",
        description: "Second criteria description",
      },
    ];

    it("should successfully create multiple criteria in bulk", async () => {
      // Arrange
      const mockOption2 = {
        _id: "64abc123def456793",
        name: "Communication Skills",
      };
      const mockCriteria2 = { ...mockCriteria, _id: "64abc123def456794" };

      mockJuryPermissions.isJuryPresident.mockResolvedValue(true);
      mockProgramRepo.findById.mockResolvedValue(mockProgram);
      mockOptionRepo.findById
        .mockResolvedValueOnce(mockOption)
        .mockResolvedValueOnce(mockOption2);
      mockCriteriaRepo.existsByProgramAndOption.mockResolvedValue(false);
      mockCriteriaRepo.create
        .mockResolvedValueOnce(mockCriteria)
        .mockResolvedValueOnce(mockCriteria2);

      // Act
      const result = await CriteriaAssessmentService.bulkCreateCriteria(
        mockProgramId,
        criteriaArray,
        mockUserId
      );

      // Assert
      expect(result).toEqual({
        success: true,
        createdCount: 2,
        errorCount: 0,
        createdCriteria: [mockCriteria, mockCriteria2],
        errors: undefined,
      });
    });

    it("should handle partial success with some errors", async () => {
      // Arrange
      mockJuryPermissions.isJuryPresident.mockResolvedValue(true);
      mockProgramRepo.findById.mockResolvedValue(mockProgram);
      mockOptionRepo.findById
        .mockResolvedValueOnce(mockOption)
        .mockResolvedValueOnce(null); // Second option not found
      mockCriteriaRepo.existsByProgramAndOption.mockResolvedValue(false);
      mockCriteriaRepo.create.mockResolvedValueOnce(mockCriteria);

      // Act
      const result = await CriteriaAssessmentService.bulkCreateCriteria(
        mockProgramId,
        criteriaArray,
        mockUserId
      );

      // Assert
      expect(result).toEqual({
        success: true,
        createdCount: 1,
        errorCount: 1,
        createdCriteria: [mockCriteria],
        errors: [
          {
            optionId: "64abc123def456793",
            error: "Option not found",
          },
        ],
      });
    });
  });

  describe("getCriteriaStats", () => {
    it("should successfully retrieve criteria statistics", async () => {
      // Arrange
      const criteriaList = [
        {
          ...mockCriteria,
          optionId: {
            name: "Technical Skills",
            fr: "Compétences techniques",
            en: "Technical Skills",
          },
        },
        {
          ...mockCriteria,
          optionId: {
            name: "Technical Skills",
            fr: "Compétences techniques",
            en: "Technical Skills",
          },
        },
        {
          ...mockCriteria,
          optionId: {
            name: "Communication",
            fr: "Communication",
            en: "Communication",
          },
        },
      ];

      mockProgramRepo.findById.mockResolvedValue(mockProgram);
      mockCriteriaRepo.countByProgram.mockResolvedValue(3);
      mockCriteriaRepo.findByProgramId.mockResolvedValue(criteriaList);

      // Act
      const result = await CriteriaAssessmentService.getCriteriaStats(
        mockProgramId,
        mockUserId,
        "fr"
      );

      // Assert
      expect(result).toEqual({
        totalCriteria: 3,
        criteriaByOption: {
          "Compétences techniques": 2,
          Communication: 1,
        },
        program: {
          id: mockProgram._id,
          name: mockProgram.name,
          code: mockProgram.code,
        },
      });
    });
  });
});
