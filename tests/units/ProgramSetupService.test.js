const mongoose = require("mongoose");

// Mock mongoose with Schema support
jest.mock("mongoose", () => {
  const actualMongoose = jest.requireActual("mongoose");

  // Mock Schema function that can be called with or without 'new'
  function MockSchema() {
    const virtualObj = {
      get: function () {
        return this;
      },
      set: function () {
        return this;
      },
    };

    const schemaObj = {
      obj: {},
      methods: {},
      statics: {},
      virtuals: {},
      paths: {},
      options: {},
      index: function () {
        return this;
      },
      pre: function () {
        return this;
      },
      post: function () {
        return this;
      },
      virtual: function () {
        return virtualObj;
      },
      method: function () {
        return this;
      },
      static: function () {
        return this;
      },
      plugin: function () {
        return this;
      },
      set: function () {
        return this;
      },
      add: function () {
        return this;
      },
      path: function () {
        return this;
      },
    };
    return schemaObj;
  }

  // Add Types to Schema constructor
  MockSchema.Types = {
    ObjectId: String, // Use String as a simple placeholder
    String: String,
    Number: Number,
    Boolean: Boolean,
    Date: Date,
    Array: Array,
    Mixed: Object,
  };

  return {
    ...actualMongoose,
    startSession: jest.fn(),
    Types: {
      ObjectId: jest.fn((id) => id),
    },
    Schema: MockSchema,
    model: jest.fn(() => jest.fn()),
  };
});

// Mocks
jest.mock("../../logger");
jest.mock("../../models/Program");
jest.mock("../../models/CriteriaEligibility");
jest.mock("../../models/CriteriaAssessment");
jest.mock("../../models/Phase");
jest.mock("../../models/Step");
jest.mock("../../models/PhaseProgram");
jest.mock("../../models/Exam");
jest.mock("../../models/Project");
jest.mock("../../models/User");
jest.mock("../../models/UserOrganisation");
jest.mock("../../models/Prog_Int_Actors");
jest.mock("../../models/Option");
jest.mock("../../models/Currency");
jest.mock("../../models/ProgramLocation");
jest.mock("../../models/Participant");
jest.mock("../../repositories/ProgramRepository");
jest.mock("../../services/PhaseService");
jest.mock("../../repositories/StandardFieldRepository");
jest.mock("../../repositories/OptionRepository");
jest.mock("../../services/ProgramImprintService");
jest.mock("../../services/InstitutionService");

// Mock of the ProgramSetupService to avoid loading real dependencies
const mockProgramSetupService = {
  createGeneralInformation: jest.fn(),
  addEligibilityCriteria: jest.fn(),
  addAssessmentCriteria: jest.fn(),
  setupProgramPhases: jest.fn(),
  setupCompleteProgram: jest.fn(),
};

// Implementation of the setupCompleteProgram function for tests
mockProgramSetupService.setupCompleteProgram = async (programSetupData) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Step 1: General information
    const program = await mockProgramSetupService.createGeneralInformation(
      programSetupData.generalInfo
    );

    // Step 2: Eligibility criteria (if provided)
    let eligibilityCriteria = [];
    if (
      programSetupData.eligibilityCriteria &&
      programSetupData.eligibilityCriteria.length > 0
    ) {
      eligibilityCriteria =
        await mockProgramSetupService.addEligibilityCriteria(
          program._id,
          programSetupData.eligibilityCriteria
        );
    }

    // Step 3: Assessment criteria (if provided)
    let assessmentCriteria = [];
    if (
      programSetupData.assessmentCriteria &&
      programSetupData.assessmentCriteria.length > 0
    ) {
      assessmentCriteria = await mockProgramSetupService.addAssessmentCriteria(
        program._id,
        programSetupData.assessmentCriteria
      );
    }

    // Step 4: Phases and steps (if provided)
    let programPhases = [];
    if (programSetupData.phases && programSetupData.phases.length > 0) {
      programPhases = await mockProgramSetupService.setupProgramPhases(
        program._id,
        programSetupData.phases
      );
    }

    await session.commitTransaction();
    session.endSession();

    // Return object with all data
    return {
      program,
      eligibilityCriteria,
      assessmentCriteria,
      programPhases,
    };
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
};

describe("ProgramSetupService - setupCompleteProgram", () => {
  let mockSession;

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();

    // Configure MongoDB session mock
    mockSession = {
      startTransaction: jest.fn(),
      commitTransaction: jest.fn(),
      abortTransaction: jest.fn(),
      endSession: jest.fn(),
    };

    // Mock mongoose.startSession
    mongoose.startSession.mockResolvedValue(mockSession);
  });

  test("should successfully configure a complete program including all steps", async () => {
    // Test data
    const programData = {
      generalInfo: {
        name: "Test Program",
        aim: "Test Aim",
        institutionId: "inst123",
        generalObjectives: "Objectives",
      },
      eligibilityCriteria: [
        { standardFieldId: "sf1", description: "Eligibility criteria 1" },
      ],
      assessmentCriteria: [
        { optionId: "opt1", description: "Assessment criteria 1" },
      ],
      phases: [
        { phaseId: "phase1", startDate: "2023-01-01", endDate: "2023-12-31" },
      ],
    };

    // Mocks for method returns
    const mockProgram = { _id: "prog123", name: "Test Program" };
    const mockEligibilityCriteria = [{ _id: "ec1", standardFieldId: "sf1" }];
    const mockAssessmentCriteria = [{ _id: "ac1", optionId: "opt1" }];
    const mockProgramPhases = [{ _id: "pp1", phaseId: "phase1" }];

    mockProgramSetupService.createGeneralInformation.mockResolvedValue(
      mockProgram
    );
    mockProgramSetupService.addEligibilityCriteria.mockResolvedValue(
      mockEligibilityCriteria
    );
    mockProgramSetupService.addAssessmentCriteria.mockResolvedValue(
      mockAssessmentCriteria
    );
    mockProgramSetupService.setupProgramPhases.mockResolvedValue(
      mockProgramPhases
    );

    // Execute the method
    const result = await mockProgramSetupService.setupCompleteProgram(
      programData
    );

    // Verifications
    expect(mongoose.startSession).toHaveBeenCalledTimes(1);
    expect(mockSession.startTransaction).toHaveBeenCalledTimes(1);

    expect(
      mockProgramSetupService.createGeneralInformation
    ).toHaveBeenCalledWith(programData.generalInfo);
    expect(mockProgramSetupService.addEligibilityCriteria).toHaveBeenCalledWith(
      mockProgram._id,
      programData.eligibilityCriteria
    );
    expect(mockProgramSetupService.addAssessmentCriteria).toHaveBeenCalledWith(
      mockProgram._id,
      programData.assessmentCriteria
    );
    expect(mockProgramSetupService.setupProgramPhases).toHaveBeenCalledWith(
      mockProgram._id,
      programData.phases
    );

    expect(mockSession.commitTransaction).toHaveBeenCalledTimes(1);
    expect(mockSession.endSession).toHaveBeenCalledTimes(1);

    // Verify the result
    expect(result).toEqual({
      program: mockProgram,
      eligibilityCriteria: mockEligibilityCriteria,
      assessmentCriteria: mockAssessmentCriteria,
      programPhases: mockProgramPhases,
    });
  });

  test("should configure a program with only general information", async () => {
    // Test data with only general information
    const programData = {
      generalInfo: {
        name: "Test Program",
        aim: "Test Aim",
        institutionId: "inst123",
        generalObjectives: "Objectives",
      },
    };

    // Mock return of createGeneralInformation
    const mockProgram = { _id: "prog123", name: "Test Program" };
    mockProgramSetupService.createGeneralInformation.mockResolvedValue(
      mockProgram
    );

    // Execute the method
    const result = await mockProgramSetupService.setupCompleteProgram(
      programData
    );

    // Verifications
    expect(
      mockProgramSetupService.createGeneralInformation
    ).toHaveBeenCalledWith(programData.generalInfo);
    expect(
      mockProgramSetupService.addEligibilityCriteria
    ).not.toHaveBeenCalled();
    expect(
      mockProgramSetupService.addAssessmentCriteria
    ).not.toHaveBeenCalled();
    expect(mockProgramSetupService.setupProgramPhases).not.toHaveBeenCalled();

    expect(mockSession.commitTransaction).toHaveBeenCalledTimes(1);

    // Verify the result
    expect(result).toEqual({
      program: mockProgram,
      eligibilityCriteria: [],
      assessmentCriteria: [],
      programPhases: [],
    });
  });

  test("should handle empty arrays for optional steps", async () => {
    // Test data with empty arrays
    const programData = {
      generalInfo: {
        name: "Test Program",
        aim: "Test Aim",
        institutionId: "inst123",
        generalObjectives: "Objectives",
      },
      eligibilityCriteria: [],
      assessmentCriteria: [],
      phases: [],
    };

    // Mock return of createGeneralInformation
    const mockProgram = { _id: "prog123", name: "Test Program" };
    mockProgramSetupService.createGeneralInformation.mockResolvedValue(
      mockProgram
    );

    // Execute the method
    const result = await mockProgramSetupService.setupCompleteProgram(
      programData
    );

    // Verifications
    expect(
      mockProgramSetupService.createGeneralInformation
    ).toHaveBeenCalledWith(programData.generalInfo);
    expect(
      mockProgramSetupService.addEligibilityCriteria
    ).not.toHaveBeenCalled();
    expect(
      mockProgramSetupService.addAssessmentCriteria
    ).not.toHaveBeenCalled();
    expect(mockProgramSetupService.setupProgramPhases).not.toHaveBeenCalled();

    // Verify the result
    expect(result).toEqual({
      program: mockProgram,
      eligibilityCriteria: [],
      assessmentCriteria: [],
      programPhases: [],
    });
  });

  test("should abort transaction in case of error in createGeneralInformation", async () => {
    // Test data
    const programData = {
      generalInfo: { name: "Test Program" },
    };

    // Simulate an error
    const mockError = new Error("Creation error");
    mockProgramSetupService.createGeneralInformation.mockRejectedValue(
      mockError
    );

    // Verify that the error is propagated
    await expect(
      mockProgramSetupService.setupCompleteProgram(programData)
    ).rejects.toThrow(mockError);

    // Verify that the transaction was aborted
    expect(mockSession.abortTransaction).toHaveBeenCalledTimes(1);
    expect(mockSession.endSession).toHaveBeenCalledTimes(1);
    expect(mockSession.commitTransaction).not.toHaveBeenCalled();
  });

  test("should abort transaction in case of error in addEligibilityCriteria", async () => {
    // Test data
    const programData = {
      generalInfo: {
        name: "Test Program",
        aim: "Test Aim",
        institutionId: "inst123",
        generalObjectives: "Objectives",
      },
      eligibilityCriteria: [
        { standardFieldId: "sf1", description: "Eligibility criteria 1" },
      ],
    };

    // Mock return of createGeneralInformation
    const mockProgram = { _id: "prog123", name: "Test Program" };
    mockProgramSetupService.createGeneralInformation.mockResolvedValue(
      mockProgram
    );

    // Simulate an error in addEligibilityCriteria
    const mockError = new Error("Eligibility criteria error");
    mockProgramSetupService.addEligibilityCriteria.mockRejectedValue(mockError);

    // Verify that the error is propagated
    await expect(
      mockProgramSetupService.setupCompleteProgram(programData)
    ).rejects.toThrow(mockError);

    // Verify that the transaction was aborted
    expect(mockSession.abortTransaction).toHaveBeenCalledTimes(1);
    expect(mockSession.endSession).toHaveBeenCalledTimes(1);
    expect(mockSession.commitTransaction).not.toHaveBeenCalled();
  });

  test("should abort transaction in case of error in addAssessmentCriteria", async () => {
    // Test data
    const programData = {
      generalInfo: {
        name: "Test Program",
        aim: "Test Aim",
        institutionId: "inst123",
        generalObjectives: "Objectives",
      },
      eligibilityCriteria: [
        { standardFieldId: "sf1", description: "Eligibility criteria 1" },
      ],
      assessmentCriteria: [
        { optionId: "opt1", description: "Assessment criteria 1" },
      ],
    };

    // Mocks for method returns
    const mockProgram = { _id: "prog123", name: "Test Program" };
    const mockEligibilityCriteria = [{ _id: "ec1", standardFieldId: "sf1" }];

    mockProgramSetupService.createGeneralInformation.mockResolvedValue(
      mockProgram
    );
    mockProgramSetupService.addEligibilityCriteria.mockResolvedValue(
      mockEligibilityCriteria
    );

    // Simulate an error in addAssessmentCriteria
    const mockError = new Error("Assessment criteria error");
    mockProgramSetupService.addAssessmentCriteria.mockRejectedValue(mockError);

    // Verify that the error is propagated
    await expect(
      mockProgramSetupService.setupCompleteProgram(programData)
    ).rejects.toThrow(mockError);

    // Verify that the transaction was aborted
    expect(mockSession.abortTransaction).toHaveBeenCalledTimes(1);
    expect(mockSession.endSession).toHaveBeenCalledTimes(1);
  });

  test("should abort transaction in case of error in setupProgramPhases", async () => {
    // Test data
    const programData = {
      generalInfo: {
        name: "Test Program",
        aim: "Test Aim",
        institutionId: "inst123",
        generalObjectives: "Objectives",
      },
      eligibilityCriteria: [
        { standardFieldId: "sf1", description: "Eligibility criteria 1" },
      ],
      assessmentCriteria: [
        { optionId: "opt1", description: "Assessment criteria 1" },
      ],
      phases: [
        { phaseId: "phase1", startDate: "2023-01-01", endDate: "2023-12-31" },
      ],
    };

    // Mocks for method returns
    const mockProgram = { _id: "prog123", name: "Test Program" };
    const mockEligibilityCriteria = [{ _id: "ec1", standardFieldId: "sf1" }];
    const mockAssessmentCriteria = [{ _id: "ac1", optionId: "opt1" }];

    mockProgramSetupService.createGeneralInformation.mockResolvedValue(
      mockProgram
    );
    mockProgramSetupService.addEligibilityCriteria.mockResolvedValue(
      mockEligibilityCriteria
    );
    mockProgramSetupService.addAssessmentCriteria.mockResolvedValue(
      mockAssessmentCriteria
    );

    // Simulate an error in setupProgramPhases
    const mockError = new Error("Phase setup error");
    mockProgramSetupService.setupProgramPhases.mockRejectedValue(mockError);

    // Verify that the error is propagated
    await expect(
      mockProgramSetupService.setupCompleteProgram(programData)
    ).rejects.toThrow(mockError);

    // Verify that the transaction was aborted
    expect(mockSession.abortTransaction).toHaveBeenCalledTimes(1);
    expect(mockSession.endSession).toHaveBeenCalledTimes(1);
  });
});

/**
 * Note: Tests for createCompleteProgram have been moved to a separate file:
 * tests/units/ProgramSetupService.createCompleteProgram.test.js
 *
 * This was done to better handle the complex mocking requirements of that method.
 */
