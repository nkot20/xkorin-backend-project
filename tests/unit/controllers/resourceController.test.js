const ResourceController = require('../../../controllers/resource.controller');
const ResourceService = require('../../../services/ResourceService');
const CustomError = require('../../../exceptions/CustomError');
const GeneralInternalServerError = require('../../../exceptions/GeneralInternalServerError');
const InvalidIdError = require('../../../exceptions/InvalidIdError');

// Mock des services
jest.mock('../../../services/ResourceService');
jest.mock('../../../logger');

describe('ResourceController', () => {
  let req, res, next;

  beforeEach(() => {
    jest.clearAllMocks();
    req = {
      params: {},
      body: {},
      lang: 'fr'
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    next = jest.fn();
  });

  describe('getProgramResourceRatios', () => {
    const mockProgramId = '648f123456789abcdef12345';
    const mockRatiosData = {
      programId: mockProgramId,
      totalProgramProjects: 2,
      resourcesFound: 2,
      allowedToEstimatedRatio: 0.6034,
      allowedToAuditedRatio: 0.7609,
      totalAllowed: 3500,
      totalEstimated: 5800,
      totalAudited: 4600,
      programProjects: [
        {
          programProjectId: '648f111111111111111111',
          allowedAmount: 1500,
          estimatedAmount: 2800,
          auditedAmount: 2100,
          allowedToEstimatedRatio: 0.5357,
          allowedToAuditedRatio: 0.7143,
          variableCount: 2
        },
        {
          programProjectId: '648f222222222222222222',
          allowedAmount: 2000,
          estimatedAmount: 3000,
          auditedAmount: 2500,
          allowedToEstimatedRatio: 0.6667,
          allowedToAuditedRatio: 0.8,
          variableCount: 1
        }
      ]
    };

    beforeEach(() => {
      req.params.programId = mockProgramId;
    });

    it('should successfully return resource ratios with status 200', async () => {
      ResourceService.getProgramResourceRatios.mockResolvedValue(mockRatiosData);

      await ResourceController.getProgramResourceRatios(req, res);

      expect(ResourceService.getProgramResourceRatios).toHaveBeenCalledWith(mockProgramId);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockRatiosData,
        message: "Resource ratios retrieved successfully"
      });
    });

    it('should handle empty program data correctly', async () => {
      const emptyData = {
        programId: mockProgramId,
        totalProgramProjects: 0,
        resourcesFound: 0,
        allowedToEstimatedRatio: 0,
        allowedToAuditedRatio: 0,
        totalAllowed: 0,
        totalEstimated: 0,
        totalAudited: 0,
        programProjects: []
      };
      ResourceService.getProgramResourceRatios.mockResolvedValue(emptyData);

      await ResourceController.getProgramResourceRatios(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: emptyData,
        message: "Resource ratios retrieved successfully"
      });
    });

    it('should handle InvalidIdError with status 400', async () => {
      const invalidIdError = new InvalidIdError();
      invalidIdError.status = 400;
      invalidIdError.code = 'INVALID_ID';
      invalidIdError.getMessage = jest.fn().mockReturnValue('ID invalide');
      
      ResourceService.getProgramResourceRatios.mockRejectedValue(invalidIdError);

      await ResourceController.getProgramResourceRatios(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        code: 'INVALID_ID',
        message: 'ID invalide'
      });
    });

    it('should handle custom errors correctly', async () => {
      const customError = new CustomError('PROGRAM_NOT_FOUND', 'Programme non trouvé', 404);
      customError.getMessage = jest.fn().mockReturnValue('Programme non trouvé');

      ResourceService.getProgramResourceRatios.mockRejectedValue(customError);

      await ResourceController.getProgramResourceRatios(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        code: 'PROGRAM_NOT_FOUND',
        message: 'Programme non trouvé'
      });
    });

    it('should handle unexpected errors with GeneralInternalServerError', async () => {
      ResourceService.getProgramResourceRatios.mockRejectedValue(new Error('Unexpected error'));

      await ResourceController.getProgramResourceRatios(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        code: expect.any(String),
        message: expect.any(String)
      });
    });

    it('should call getMessage with correct language parameter', async () => {
      const customError = new CustomError('TEST_ERROR', 'Erreur de test', 400);
      customError.getMessage = jest.fn().mockReturnValue('Test error message');
      
      ResourceService.getProgramResourceRatios.mockRejectedValue(customError);
      req.lang = 'en';

      await ResourceController.getProgramResourceRatios(req, res);

      expect(customError.getMessage).toHaveBeenCalledWith('en');
    });

    it('should default to French language when req.lang is not provided', async () => {
      const customError = new CustomError('TEST_ERROR', 'Erreur de test', 400);
      customError.getMessage = jest.fn().mockReturnValue('Erreur de test');
      
      ResourceService.getProgramResourceRatios.mockRejectedValue(customError);
      delete req.lang;

      await ResourceController.getProgramResourceRatios(req, res);

      expect(customError.getMessage).toHaveBeenCalledWith('fr');
    });

    it('should verify service method is called with correct parameters', async () => {
      ResourceService.getProgramResourceRatios.mockResolvedValue(mockRatiosData);

      await ResourceController.getProgramResourceRatios(req, res);

      expect(ResourceService.getProgramResourceRatios).toHaveBeenCalledTimes(1);
      expect(ResourceService.getProgramResourceRatios).toHaveBeenCalledWith(mockProgramId);
    });

    it('should handle zero ratio values correctly', async () => {
      const zeroRatiosData = {
        ...mockRatiosData,
        allowedToEstimatedRatio: 0,
        allowedToAuditedRatio: 0,
        totalEstimated: 0,
        totalAudited: 0
      };
      ResourceService.getProgramResourceRatios.mockResolvedValue(zeroRatiosData);

      await ResourceController.getProgramResourceRatios(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: zeroRatiosData,
        message: "Resource ratios retrieved successfully"
      });
    });
  });

  describe('getResourceRatiosEvolution', () => {
    const mockProgramId = '648f123456789abcdef12345';
    const mockEvolutionData = {
      programId: mockProgramId,
      evolution: [
        {
          month: 'janv. 2024',
          period: {
            start: new Date('2024-01-01'),
            end: new Date('2024-01-31')
          },
          programRatios: {
            allowedToEstimatedRatio: 0.6,
            allowedToAuditedRatio: 0.8,
            totalAllowed: 1000,
            totalEstimated: 1666,
            totalAudited: 1250,
            resourcesFound: 2
          },
          globalAverageRatios: {
            allowedToEstimatedRatio: 0.55,
            allowedToAuditedRatio: 0.75,
            totalAllowed: 5000,
            totalEstimated: 9090,
            totalAudited: 6666,
            resourcesFound: 10,
            programsAnalyzed: 5
          }
        }
      ],
      summary: {
        currentProgram: {
          programId: mockProgramId,
          allowedToEstimatedRatio: 0.65,
          allowedToAuditedRatio: 0.82
        },
        currentGlobal: {
          allowedToEstimatedRatio: 0.58,
          allowedToAuditedRatio: 0.78,
          programsAnalyzed: 15
        },
        periodsAnalyzed: 12
      }
    };

    beforeEach(() => {
      req.params.programId = mockProgramId;
    });

    it('should successfully return resource ratios evolution with status 200', async () => {
      ResourceService.getResourceRatiosEvolution.mockResolvedValue(mockEvolutionData);

      await ResourceController.getResourceRatiosEvolution(req, res);

      expect(ResourceService.getResourceRatiosEvolution).toHaveBeenCalledWith(mockProgramId);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockEvolutionData,
        message: "Resource ratios evolution retrieved successfully"
      });
    });

    it('should handle empty evolution data correctly', async () => {
      const emptyData = {
        programId: mockProgramId,
        evolution: Array(12).fill().map((_, i) => ({
          month: `mois ${i + 1}`,
          period: { start: new Date(), end: new Date() },
          programRatios: {
            allowedToEstimatedRatio: 0,
            allowedToAuditedRatio: 0,
            totalAllowed: 0,
            totalEstimated: 0,
            totalAudited: 0,
            resourcesFound: 0
          },
          globalAverageRatios: {
            allowedToEstimatedRatio: 0,
            allowedToAuditedRatio: 0,
            totalAllowed: 0,
            totalEstimated: 0,
            totalAudited: 0,
            resourcesFound: 0,
            programsAnalyzed: 0
          }
        })),
        summary: {
          currentProgram: { allowedToEstimatedRatio: 0, allowedToAuditedRatio: 0 },
          currentGlobal: { allowedToEstimatedRatio: 0, allowedToAuditedRatio: 0 },
          periodsAnalyzed: 12
        }
      };
      ResourceService.getResourceRatiosEvolution.mockResolvedValue(emptyData);

      await ResourceController.getResourceRatiosEvolution(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: emptyData,
        message: "Resource ratios evolution retrieved successfully"
      });
    });

    it('should handle InvalidIdError with status 400', async () => {
      const invalidIdError = new InvalidIdError();
      invalidIdError.status = 400;
      invalidIdError.code = 'INVALID_ID';
      invalidIdError.getMessage = jest.fn().mockReturnValue('ID de programme invalide');
      
      ResourceService.getResourceRatiosEvolution.mockRejectedValue(invalidIdError);

      await ResourceController.getResourceRatiosEvolution(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        code: 'INVALID_ID',
        message: 'ID de programme invalide'
      });
    });

    it('should handle GeneralInternalServerError with status 500', async () => {
      const internalError = new GeneralInternalServerError();
      internalError.status = 500;
      internalError.code = 'INTERNAL_SERVER_ERROR';
      internalError.getMessage = jest.fn().mockReturnValue('Erreur interne du serveur');
      
      ResourceService.getResourceRatiosEvolution.mockRejectedValue(new Error('Database error'));

      await ResourceController.getResourceRatiosEvolution(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Erreur interne du serveur'
      });
    });

    it('should handle CustomError correctly', async () => {
      const customError = new CustomError('RESOURCE_FETCH_ERROR', 'Erreur lors de la récupération des ressources', 422);
      customError.getMessage = jest.fn().mockReturnValue('Erreur lors de la récupération des ressources');
      
      ResourceService.getResourceRatiosEvolution.mockRejectedValue(customError);

      await ResourceController.getResourceRatiosEvolution(req, res);

      expect(res.status).toHaveBeenCalledWith(422);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        code: 'RESOURCE_FETCH_ERROR',
        message: 'Erreur lors de la récupération des ressources'
      });
    });

    it('should default to French language when req.lang is not provided', async () => {
      const customError = new CustomError('TEST_ERROR', 'Erreur de test', 400);
      customError.getMessage = jest.fn().mockReturnValue('Erreur de test');
      
      ResourceService.getResourceRatiosEvolution.mockRejectedValue(customError);
      delete req.lang;

      await ResourceController.getResourceRatiosEvolution(req, res);

      expect(customError.getMessage).toHaveBeenCalledWith('fr');
    });

    it('should use provided language from req.lang', async () => {
      const customError = new CustomError('TEST_ERROR', 'Test error', 400);
      customError.getMessage = jest.fn().mockReturnValue('Test error');
      
      ResourceService.getResourceRatiosEvolution.mockRejectedValue(customError);
      req.lang = 'en';

      await ResourceController.getResourceRatiosEvolution(req, res);

      expect(customError.getMessage).toHaveBeenCalledWith('en');
    });

    it('should verify service method is called with correct parameters', async () => {
      ResourceService.getResourceRatiosEvolution.mockResolvedValue(mockEvolutionData);

      await ResourceController.getResourceRatiosEvolution(req, res);

      expect(ResourceService.getResourceRatiosEvolution).toHaveBeenCalledTimes(1);
      expect(ResourceService.getResourceRatiosEvolution).toHaveBeenCalledWith(mockProgramId);
    });

    it('should handle complete evolution data structure correctly', async () => {
      const fullEvolutionData = {
        ...mockEvolutionData,
        evolution: Array(12).fill().map((_, i) => ({
          month: `mois ${i + 1}`,
          period: { start: new Date(), end: new Date() },
          programRatios: {
            allowedToEstimatedRatio: 0.6 + (i * 0.01),
            allowedToAuditedRatio: 0.8 + (i * 0.01),
            totalAllowed: 1000 + (i * 100),
            totalEstimated: 1666 + (i * 100),
            totalAudited: 1250 + (i * 100),
            resourcesFound: 2 + i
          },
          globalAverageRatios: {
            allowedToEstimatedRatio: 0.55 + (i * 0.005),
            allowedToAuditedRatio: 0.75 + (i * 0.005),
            totalAllowed: 5000 + (i * 500),
            totalEstimated: 9090 + (i * 500),
            totalAudited: 6666 + (i * 500),
            resourcesFound: 10 + i,
            programsAnalyzed: 5 + i
          }
        }))
      };
      
      ResourceService.getResourceRatiosEvolution.mockResolvedValue(fullEvolutionData);

      await ResourceController.getResourceRatiosEvolution(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: fullEvolutionData,
        message: "Resource ratios evolution retrieved successfully"
      });

      // Verify that the evolution array has 12 months
      const responseData = res.json.mock.calls[0][0].data;
      expect(responseData.evolution).toHaveLength(12);
    });
  });
}); 
