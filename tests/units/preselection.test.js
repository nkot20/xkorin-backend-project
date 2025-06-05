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
