const DashboardUsagerService = require("../../services/DashboardUsagerService");
const ProgramService = require("../../services/ProgramService");
const CriteriaEligibility = require("../../models/CriteriaEligibility");
const Usager = require("../../models/Usager");
const User = require("../../models/User");

// Mock des dépendances
jest.mock("../../services/ProgramService");
jest.mock("../../models/CriteriaEligibility");
jest.mock("../../models/Usager");
jest.mock("../../models/User");

describe("DashboardUsagerService - Eligibility Tests", () => {
  const mockUsagerId = "507f1f77bcf86cd799439011";
  const mockUsager = {
    _id: mockUsagerId,
    age: 25,
    gender: "M",
    user_id: ["507f1f77bcf86cd799439012"],
    toObject: jest.fn().mockReturnValue({
      _id: mockUsagerId,
      age: 25,
      gender: "M",
      user_id: ["507f1f77bcf86cd799439012"]
    })
  };

  const mockUser = {
    _id: "507f1f77bcf86cd799439012",
    name: "Test User",
    email: "test@example.com",
    toObject: jest.fn().mockReturnValue({
      _id: "507f1f77bcf86cd799439012",
      name: "Test User",
      email: "test@example.com"
    })
  };

  const mockPrograms = [
    {
      _id: "507f1f77bcf86cd799439013",
      name: "Programme Test 1",
      acronym: "PT1",
      description: "Programme de test",
      amount: 50000,
      status: "Open"
    },
    {
      _id: "507f1f77bcf86cd799439014", 
      name: "Programme Test 2",
      acronym: "PT2",
      description: "Autre programme de test",
      amount: 75000,
      status: "Open"
    }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock Usager.findById
    Usager.findById.mockResolvedValue(mockUsager);
    
    // Mock User.findOne
    User.findOne.mockResolvedValue(mockUser);
    
    // Mock ProgramService.getOpenPrograms
    ProgramService.getOpenPrograms.mockResolvedValue(mockPrograms);
  });

  describe("calculateEligibilityPercentage", () => {
    it("devrait calculer 100% d'éligibilité quand tous les critères sont remplis", () => {
      const criteria = [
        {
          standardFieldId: { name: 'age', type: 'number' },
          validationRules: [{ type: 'MIN_VALUE', value: 18 }],
          weight: 2,
          target: 'demographic'
        },
        {
          standardFieldId: { name: 'gender', type: 'string' },
          validationRules: [{ type: 'IN_LIST', values: ['M', 'F'] }],
          weight: 1,
          target: 'demographic'
        }
      ];

      const userData = { age: 25, gender: 'M' };
      
      const percentage = DashboardUsagerService.calculateEligibilityPercentage(criteria, userData);
      
      expect(percentage).toBe(100);
    });

    it("devrait calculer 0% d'éligibilité quand aucun critère n'est rempli", () => {
      const criteria = [
        {
          standardFieldId: { name: 'age', type: 'number' },
          validationRules: [{ type: 'MIN_VALUE', value: 30 }],
          weight: 1,
          target: 'demographic'
        }
      ];

      const userData = { age: 25 };
      
      const percentage = DashboardUsagerService.calculateEligibilityPercentage(criteria, userData);
      
      expect(percentage).toBe(0);
    });

    it("devrait calculer un pourcentage partiel quand certains critères sont remplis", () => {
      const criteria = [
        {
          standardFieldId: { name: 'age', type: 'number' },
          validationRules: [{ type: 'MIN_VALUE', value: 18 }],
          weight: 1,
          target: 'demographic'
        },
        {
          standardFieldId: { name: 'experience', type: 'number' },
          validationRules: [{ type: 'MIN_VALUE', value: 5 }],
          weight: 1,
          target: 'professional'
        }
      ];

      const userData = { age: 25, experience: 2 }; // Seul age remplit les critères
      
      const percentage = DashboardUsagerService.calculateEligibilityPercentage(criteria, userData);
      
      expect(percentage).toBe(50); // 1/2 critères remplis = 50%
    });
  });

  describe("getUserEligibleOpenPrograms", () => {
    it("devrait retourner les programmes éligibles avec leur pourcentage d'éligibilité", async () => {
      // Mock CriteriaEligibility pour le premier programme
      const mockCriteria1 = [
        {
          programId: mockPrograms[0]._id,
          standardFieldId: { name: 'age', type: 'number' },
          validationRules: [{ type: 'MIN_VALUE', value: 18 }],
          weight: 1,
          target: 'demographic',
          isActive: true
        }
      ];

      // Mock CriteriaEligibility pour le deuxième programme
      const mockCriteria2 = [
        {
          programId: mockPrograms[1]._id,
          standardFieldId: { name: 'age', type: 'number' },
          validationRules: [{ type: 'MIN_VALUE', value: 30 }],
          weight: 1,
          target: 'demographic',
          isActive: true
        }
      ];

      // Mock CriteriaEligibility.find pour retourner différents critères selon le programId
      CriteriaEligibility.find.mockImplementation(({ programId }) => {
        const criteria = programId === mockPrograms[0]._id ? mockCriteria1 : mockCriteria2;
        return {
          populate: jest.fn().mockResolvedValue(criteria)
        };
      });

      const result = await DashboardUsagerService.getUserEligibleOpenPrograms(mockUsagerId);

      expect(result).toHaveLength(1); // Seul le premier programme devrait être éligible
      expect(result[0]).toMatchObject({
        _id: mockPrograms[0]._id,
        name: mockPrograms[0].name,
        eligibilityPercentage: 100,
        isEligible: true
      });
    });

    it("devrait retourner un programme avec 100% d'éligibilité quand il n'y a pas de critères", async () => {
      // Mock CriteriaEligibility.find pour retourner aucun critère
      CriteriaEligibility.find.mockImplementation(() => ({
        populate: jest.fn().mockResolvedValue([])
      }));

      const result = await DashboardUsagerService.getUserEligibleOpenPrograms(mockUsagerId);

      expect(result).toHaveLength(2); // Tous les programmes ouverts devraient être éligibles
      expect(result[0].eligibilityPercentage).toBe(100);
      expect(result[1].eligibilityPercentage).toBe(100);
    });

    it("devrait gérer les erreurs gracieusement", async () => {
      Usager.findById.mockRejectedValue(new Error("Database error"));

      await expect(
        DashboardUsagerService.getUserEligibleOpenPrograms(mockUsagerId)
      ).rejects.toThrow("Failed to retrieve eligible open programs");
    });

    it("devrait valider le format de l'ID utilisateur", async () => {
      const invalidId = "invalid-id";

      await expect(
        DashboardUsagerService.getUserEligibleOpenPrograms(invalidId)
      ).rejects.toThrow("Usager not found");
    });
  });

  describe("validateRule", () => {
    it("devrait valider REQUIRED correctement", () => {
      expect(DashboardUsagerService.validateRule({ type: 'REQUIRED' }, "value")).toBe(true);
      expect(DashboardUsagerService.validateRule({ type: 'REQUIRED' }, "")).toBe(false);
      expect(DashboardUsagerService.validateRule({ type: 'REQUIRED' }, null)).toBe(false);
      expect(DashboardUsagerService.validateRule({ type: 'REQUIRED' }, undefined)).toBe(false);
    });

    it("devrait valider MIN_VALUE correctement", () => {
      expect(DashboardUsagerService.validateRule({ type: 'MIN_VALUE', value: 18 }, 25)).toBe(true);
      expect(DashboardUsagerService.validateRule({ type: 'MIN_VALUE', value: 18 }, 15)).toBe(false);
    });

    it("devrait valider IN_LIST correctement", () => {
      expect(DashboardUsagerService.validateRule({ type: 'IN_LIST', values: ['M', 'F'] }, 'M')).toBe(true);
      expect(DashboardUsagerService.validateRule({ type: 'IN_LIST', values: ['M', 'F'] }, 'O')).toBe(false);
    });

    it("devrait gérer les règles inconnues", () => {
      expect(DashboardUsagerService.validateRule({ type: 'UNKNOWN_RULE' }, "value")).toBe(true);
    });
  });

  describe("getDashboardStats", () => {
    it("devrait retourner les statistiques avec le nombre de programmes éligibles", async () => {
      // Mock des données nécessaires
      const mockProjects = [];
      const mockApplications = [];
      
      // Mock les méthodes utilisées dans getDashboardStats
      jest.spyOn(require("../../models/Project"), 'find').mockResolvedValue(mockProjects);
      jest.spyOn(require("../../models/ProgramProject"), 'find').mockResolvedValue(mockApplications);
      jest.spyOn(require("../../models/Exam"), 'distinct').mockResolvedValue([]);
      jest.spyOn(require("../../models/Exam"), 'countDocuments').mockResolvedValue(0);

      // Mock getEligibleOpenProgramsCount
      jest.spyOn(DashboardUsagerService, 'getEligibleOpenProgramsCount').mockResolvedValue(2);

      const result = await DashboardUsagerService.getDashboardStats(mockUsagerId);

      expect(result).toMatchObject({
        myProjects: expect.any(Object),
        myApplications: expect.any(Object),
        openPrograms: {
          total: 2,
          eligible: 2
        }
      });
    });
  });
});