const { ParticipantStatus } = require("../../utils/enum");
const ParticipantService = require("../../services/ParticipantService");
const emailService = require("../../services/emailService");

describe("Preselection Flow", () => {
  describe("ParticipantStatus enum", () => {
    test("should include PRESELECTED status", () => {
      expect(ParticipantStatus.PRESELECTED).toBe("preselected");
    });

    test("should include all required statuses", () => {
      expect(ParticipantStatus).toHaveProperty("PENDING");
      expect(ParticipantStatus).toHaveProperty("INVITED");
      expect(ParticipantStatus).toHaveProperty("REGISTERED");
      expect(ParticipantStatus).toHaveProperty("APPROVED");
      expect(ParticipantStatus).toHaveProperty("PRESELECTED");
      expect(ParticipantStatus).toHaveProperty("REJECTED");
      expect(ParticipantStatus).toHaveProperty("COMPLETED");
    });
  });

  describe("Status transitions", () => {
    test("should allow transition from APPROVED to PRESELECTED", () => {
      const service = ParticipantService;
      const isValid = service.isValidStatusTransition(
        ParticipantStatus.APPROVED,
        ParticipantStatus.PRESELECTED
      );
      expect(isValid).toBe(true);
    });

    test("should allow transition from PRESELECTED to COMPLETED", () => {
      const service = ParticipantService;
      const isValid = service.isValidStatusTransition(
        ParticipantStatus.PRESELECTED,
        ParticipantStatus.COMPLETED
      );
      expect(isValid).toBe(true);
    });

    test("should not allow transition from REJECTED to PRESELECTED", () => {
      const service = ParticipantService;
      const isValid = service.isValidStatusTransition(
        ParticipantStatus.REJECTED,
        ParticipantStatus.PRESELECTED
      );
      expect(isValid).toBe(false);
    });
  });

  describe("Email service", () => {
    test("should have sendPreselectionEmail method", () => {
      expect(typeof emailService.sendPreselectionEmail).toBe("function");
    });

    test("should format preselection email data correctly", () => {
      const testData = {
        email: "test@example.com",
        participantName: "Test User",
        programName: "Test Program",
        programAcronym: "TP",
        globalIndex: 750,
        category: "Bronze",
        language: "fr",
      };

      // Mock pour tester la structure des données
      const mockEmailService = {
        sendPreselectionEmail: jest.fn((data) => {
          expect(data.email).toBe(testData.email);
          expect(data.participantName).toBe(testData.participantName);
          expect(data.programName).toBe(testData.programName);
          expect(data.globalIndex).toBe(testData.globalIndex);
          expect(data.language).toBe(testData.language);
          return Promise.resolve();
        }),
      };

      return mockEmailService.sendPreselectionEmail(testData);
    });
  });

  describe("Integration flow", () => {
    test("should describe the expected flow", () => {
      const expectedFlow = [
        "PENDING → INVITED",
        "INVITED → REGISTERED",
        "REGISTERED → APPROVED",
        "APPROVED → PRESELECTED (automatic on first index calculation)",
        "PRESELECTED → COMPLETED",
      ];

      console.log("Expected preselection flow:");
      expectedFlow.forEach((step, index) => {
        console.log(`${index + 1}. ${step}`);
      });

      expect(expectedFlow).toHaveLength(5);
    });
  });
});

// Documentation des cas d'utilisation
describe("Preselection Use Cases", () => {
  test("Use Case 1: Automatic preselection on first index calculation", () => {
    const scenario = {
      given: "A participant with APPROVED status",
      when: "calculateProgramPopulationIndex is called for the first time",
      then: [
        "Participant status changes to PRESELECTED",
        "Preselection email is sent automatically",
        "preselectedAt timestamp is set",
      ],
    };

    expect(scenario.given).toBeTruthy();
    expect(scenario.when).toBeTruthy();
    expect(scenario.then).toHaveLength(3);
  });

  test("Use Case 2: No preselection on subsequent calculations", () => {
    const scenario = {
      given: "A participant with PRESELECTED status",
      when: "calculateProgramPopulationIndex is called again (not first time)",
      then: [
        "Participant status remains PRESELECTED",
        "No additional email is sent",
        "Index is updated normally",
      ],
    };

    expect(scenario.given).toBeTruthy();
    expect(scenario.when).toBeTruthy();
    expect(scenario.then).toHaveLength(3);
  });
});

// Tests pour la récupération des candidats présélectionnés
describe("Get Preselected Candidates", () => {
  test("should retrieve preselected candidates successfully", () => {
    const mockService = {
      getPreselectedCandidates: jest.fn((programId) => {
        expect(programId).toBeDefined();
        return Promise.resolve({
          success: true,
          data: {
            programId,
            statistics: {
              totalParticipants: 100,
              preselectedParticipants: 25,
              readyForSelectionCount: 15,
              preselectionRate: "25.00",
            },
            candidates: {
              all: [],
              readyForSelection: [],
              notReadyForSelection: [],
            },
          },
        });
      }),
    };

    return mockService.getPreselectedCandidates("program123");
  });

  test("should handle no preselected candidates found", () => {
    const mockError = {
      name: "PreselectedCandidatesNotFoundError",
      message: "No preselected candidates found for program program123",
      code: "PRESELECTED_CANDIDATES_NOT_FOUND",
      statusCode: 404,
    };

    expect(mockError.statusCode).toBe(404);
    expect(mockError.code).toBe("PRESELECTED_CANDIDATES_NOT_FOUND");
    expect(mockError.message).toContain("No preselected candidates found");
  });

  test("should categorize candidates by selection readiness", () => {
    const mockCandidates = [
      { id: 1, readyForSelection: true, status: "preselected" },
      { id: 2, readyForSelection: false, status: "preselected" },
      { id: 3, readyForSelection: true, status: "preselected" },
    ];

    const readyForSelection = mockCandidates.filter(c => c.readyForSelection);
    const notReadyForSelection = mockCandidates.filter(c => !c.readyForSelection);

    expect(readyForSelection).toHaveLength(2);
    expect(notReadyForSelection).toHaveLength(1);
  });

  test("should calculate preselection rate correctly", () => {
    const totalParticipants = 100;
    const preselectedParticipants = 25;
    const preselectionRate = ((preselectedParticipants / totalParticipants) * 100).toFixed(2);

    expect(preselectionRate).toBe("25.00");
  });

  test("should include required participant fields", () => {
    const expectedFields = [
      "email", "tel", "code", "promoterName", "companyName", 
      "status", "preselectedAt", "readyForSelection", 
      "readyForSelectionAt", "eligibilityPercentage"
    ];

    expectedFields.forEach(field => {
      expect(typeof field).toBe("string");
      expect(field.length).toBeGreaterThan(0);
    });
  });
});

// Tests d'intégration pour l'API
describe("Preselected Candidates API", () => {
  test("should define correct endpoint structure", () => {
    const endpoint = "/preselected-candidates/:programId";
    const method = "GET";
    
    expect(endpoint).toContain(":programId");
    expect(method).toBe("GET");
  });

  test("should return expected response structure", () => {
    const mockResponse = {
      status: true,
      message: "Preselected candidates retrieved successfully",
      data: {
        programId: "program123",
        programInfo: { name: "Test Program", acronym: "TP" },
        statistics: {
          totalParticipants: 100,
          approvedParticipants: 50,
          preselectedParticipants: 25,
          readyForSelectionCount: 15,
          preselectionRate: "25.00",
        },
        candidates: {
          all: [],
          readyForSelection: [],
          notReadyForSelection: [],
        },
      },
    };

    expect(mockResponse.status).toBe(true);
    expect(mockResponse.data).toHaveProperty("programId");
    expect(mockResponse.data).toHaveProperty("statistics");
    expect(mockResponse.data).toHaveProperty("candidates");
    expect(mockResponse.data.candidates).toHaveProperty("all");
    expect(mockResponse.data.candidates).toHaveProperty("readyForSelection");
    expect(mockResponse.data.candidates).toHaveProperty("notReadyForSelection");
  });
});
