const ResourceService = require("../../../services/ResourceService");
const ResourceRepository = require("../../../repositories/ResourceRepository");
const InvalidIdError = require("../../../exceptions/InvalidIdError");
const GeneralInternalServerError = require("../../../exceptions/GeneralInternalServerError");
const Program = require("../../../__mocks__/models/Program.js");

jest.mock("../../../repositories/ResourceRepository");
jest.mock("../../../logger");

describe("ResourceService", () => {
  const mockProgramId = "648f123456789abcdef12345";
  const mockProgram = {
    _id: mockProgramId,
    aim: "Support",
    amount: 50000,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    Program.findById.mockReset();
    Program.findById.mockResolvedValue(mockProgram);
  });

  describe("getProgramResourceRatios", () => {
    const mockProgramProjects = [
      { _id: "648f111111111111111111" },
      { _id: "648f222222222222222222" },
    ];
    const mockResources = [
      {
        programProjectId: "648f111111111111111111",
        variables: [
          {
            financial_needs: {
              allowed: 1000,
              estimated: 2000,
              audited: 1500,
            },
          },
          {
            financial_needs: {
              allowed: 500,
              estimated: 800,
              audited: 600,
            },
          },
        ],
      },
      {
        programProjectId: "648f222222222222222222",
        variables: [
          {
            financial_needs: {
              allowed: 2000,
              estimated: 3000,
              audited: 2500,
            },
          },
        ],
      },
    ];

    beforeEach(() => {
      ResourceRepository.isValidObjectId.mockReturnValue(true);
      ResourceRepository.findProgramProjectsByProgramId.mockResolvedValue(
        mockProgramProjects
      );
      ResourceRepository.findResourcesByProgramProjectIds.mockResolvedValue(
        mockResources
      );
    });

    it("should successfully return resource ratios for a valid program", async () => {
      const result = await ResourceService.getProgramResourceRatios(
        mockProgramId
      );

      expect(result).toMatchObject({
        programId: mockProgramId,
        totalProgramProjects: 2,
        resourcesFound: 2,
        allowedToEstimatedRatio: expect.any(Number),
        allowedToAuditedRatio: expect.any(Number),
        totalAllowed: 3500,
        totalEstimated: 5800,
        totalAudited: 4600,
        programProjects: expect.any(Array),
      });

      expect(result.allowedToEstimatedRatio).toBeCloseTo(3500 / 5800);
      expect(result.allowedToAuditedRatio).toBeCloseTo(3500 / 4600);
      expect(result.programProjects).toHaveLength(2);
    });

    it("should return zero ratios when no program projects found", async () => {
      ResourceRepository.findProgramProjectsByProgramId.mockResolvedValue([]);

      const result = await ResourceService.getProgramResourceRatios(
        mockProgramId
      );

      expect(result).toMatchObject({
        programId: mockProgramId,
        totalProgramProjects: 0,
        resourcesFound: 0,
        allowedToEstimatedRatio: 0,
        allowedToAuditedRatio: 0,
        totalAllowed: 0,
        totalEstimated: 0,
        totalAudited: 0,
        programProjects: [],
      });
    });

    it("should handle program with projects but no resources", async () => {
      ResourceRepository.findResourcesByProgramProjectIds.mockResolvedValue([]);

      const result = await ResourceService.getProgramResourceRatios(
        mockProgramId
      );

      expect(result).toMatchObject({
        programId: mockProgramId,
        totalProgramProjects: 2,
        resourcesFound: 0,
        allowedToEstimatedRatio: 0,
        allowedToAuditedRatio: 0,
        totalAllowed: 0,
        totalEstimated: 0,
        totalAudited: 0,
        programProjects: [],
      });
    });

    it("should handle resources with no financial_needs", async () => {
      const resourcesWithoutFinancialNeeds = [
        {
          programProjectId: "648f111111111111111111",
          variables: [
            {
              // No financial_needs
            },
          ],
        },
      ];
      ResourceRepository.findResourcesByProgramProjectIds.mockResolvedValue(
        resourcesWithoutFinancialNeeds
      );

      const result = await ResourceService.getProgramResourceRatios(
        mockProgramId
      );

      expect(result.totalAllowed).toBe(0);
      expect(result.totalEstimated).toBe(0);
      expect(result.totalAudited).toBe(0);
      expect(result.allowedToEstimatedRatio).toBe(0);
      expect(result.allowedToAuditedRatio).toBe(0);
    });

    it("should calculate correct ratios when estimated is zero", async () => {
      const resourcesWithZeroEstimated = [
        {
          programProjectId: "648f111111111111111111",
          variables: [
            {
              financial_needs: {
                allowed: 1000,
                estimated: 0,
                audited: 1500,
              },
            },
          ],
        },
      ];
      ResourceRepository.findResourcesByProgramProjectIds.mockResolvedValue(
        resourcesWithZeroEstimated
      );

      const result = await ResourceService.getProgramResourceRatios(
        mockProgramId
      );

      expect(result.allowedToEstimatedRatio).toBe(0);
      expect(result.allowedToAuditedRatio).toBeCloseTo(1000 / 1500);
    });

    it("should calculate correct ratios when audited is zero", async () => {
      const resourcesWithZeroAudited = [
        {
          programProjectId: "648f111111111111111111",
          variables: [
            {
              financial_needs: {
                allowed: 1000,
                estimated: 2000,
                audited: 0,
              },
            },
          ],
        },
      ];
      ResourceRepository.findResourcesByProgramProjectIds.mockResolvedValue(
        resourcesWithZeroAudited
      );

      const result = await ResourceService.getProgramResourceRatios(
        mockProgramId
      );

      expect(result.allowedToEstimatedRatio).toBeCloseTo(1000 / 2000);
      expect(result.allowedToAuditedRatio).toBe(0);
    });

    it("should throw InvalidIdError for invalid programId", async () => {
      // Clear all mocks and set up fresh mocks for this test only
      jest.clearAllMocks();
      ResourceRepository.isValidObjectId.mockReturnValue(false);

      await expect(
        ResourceService.getProgramResourceRatios("invalid-id")
      ).rejects.toThrow(InvalidIdError);
    });

    it("should throw GeneralInternalServerError when repository throws unexpected error", async () => {
      ResourceRepository.findProgramProjectsByProgramId.mockRejectedValue(
        new Error("Database error")
      );

      await expect(
        ResourceService.getProgramResourceRatios(mockProgramId)
      ).rejects.toThrow(GeneralInternalServerError);
    });

    it("should calculate individual project ratios correctly", async () => {
      const result = await ResourceService.getProgramResourceRatios(
        mockProgramId
      );

      expect(result.programProjects[0]).toMatchObject({
        programProjectId: "648f111111111111111111",
        allowedAmount: 1500,
        estimatedAmount: 2800,
        auditedAmount: 2100,
        allowedToEstimatedRatio: expect.any(Number),
        allowedToAuditedRatio: expect.any(Number),
        variableCount: 2,
      });

      expect(result.programProjects[1]).toMatchObject({
        programProjectId: "648f222222222222222222",
        allowedAmount: 2000,
        estimatedAmount: 3000,
        auditedAmount: 2500,
        allowedToEstimatedRatio: expect.any(Number),
        allowedToAuditedRatio: expect.any(Number),
        variableCount: 1,
      });
    });

    it("should verify repository methods are called with correct parameters", async () => {
      await ResourceService.getProgramResourceRatios(mockProgramId);

      expect(ResourceRepository.isValidObjectId).toHaveBeenCalledWith(
        mockProgramId
      );
      expect(
        ResourceRepository.findProgramProjectsByProgramId
      ).toHaveBeenCalledWith(mockProgramId);
      expect(
        ResourceRepository.findResourcesByProgramProjectIds
      ).toHaveBeenCalledWith([
        "648f111111111111111111",
        "648f222222222222222222",
      ]);
    });
  });

  describe("getResourceRatiosEvolution", () => {
    beforeEach(() => {
      // Mock the new repository methods
      ResourceRepository.findProgramProjectsByProgramIdAndPeriod = jest.fn();
      ResourceRepository.findAllProgramProjectsByPeriod = jest.fn();
      ResourceRepository.findAllProgramProjects = jest.fn();

      // Spy on the service methods that are called internally
      jest.spyOn(ResourceService, "getProgramResourceRatios");
      jest.spyOn(ResourceService, "getGlobalResourceRatios");
      jest.spyOn(ResourceService, "getProgramResourceRatiosForPeriod");
      jest.spyOn(ResourceService, "getGlobalResourceRatiosForPeriod");
    });

    it("should successfully return resource ratios evolution for 12 months", async () => {
      // Mock the repository methods needed for the calculation
      ResourceRepository.isValidObjectId.mockReturnValue(true);
      ResourceRepository.findProgramProjectsByProgramIdAndPeriod.mockResolvedValue(
        []
      );
      ResourceRepository.findAllProgramProjectsByPeriod.mockResolvedValue([]);
      ResourceRepository.findProgramProjectsByProgramId.mockResolvedValue([]);
      ResourceRepository.findAllProgramProjects.mockResolvedValue([]);
      ResourceRepository.findResourcesByProgramProjectIds.mockResolvedValue([]);

      const result = await ResourceService.getResourceRatiosEvolution(
        mockProgramId
      );

      expect(result).toMatchObject({
        programId: mockProgramId,
        evolution: expect.any(Array),
        summary: expect.objectContaining({
          currentProgram: expect.any(Object),
          currentGlobal: expect.any(Object),
          periodsAnalyzed: 12,
        }),
      });

      expect(result.evolution).toHaveLength(12);
    });

    it("should throw InvalidIdError for invalid programId", async () => {
      ResourceRepository.isValidObjectId.mockReturnValue(false);

      await expect(
        ResourceService.getResourceRatiosEvolution("invalid-id")
      ).rejects.toThrow(InvalidIdError);
    });
  });
});
