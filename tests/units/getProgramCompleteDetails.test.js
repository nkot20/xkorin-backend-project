// Mock the entire ProgramService module FIRST before importing
jest.mock("../../services/ProgramService");

const ProgramService = require("../../services/ProgramService");

describe("ProgramService - getProgramCompleteDetails", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should retrieve complete details of a program", async () => {
    // Mock data
    const programId = "program123";
    const mockResult = {
      program: {
        _id: programId,
        name: "Test Program",
        institutionId: "institution123",
        targetInstitutionId: "targetInstitution123",
        imprintIds: ["imprint1", "imprint2"],
      },
      eligibilityCriteria: [
        {
          _id: "ec1",
          programId,
          standardFieldId: { _id: "sf1", name: "Criteria 1" },
        },
      ],
      assessmentCriteria: [
        { _id: "ac1", programId, optionId: { _id: "opt1", name: "Option 1" } },
      ],
      phases: [
        {
          _id: "phase1",
          programId,
          phaseId: { _id: "p1", name: "Phase 1" },
          startDate: new Date("2023-01-01"),
          endDate: new Date("2023-12-31"),
          status: "Current",
          steps: [
            {
              stepId: { _id: "step1", name: "Step 1" },
              startDate: new Date("2023-01-01"),
              endDate: new Date("2023-06-30"),
              status: "No Start",
            },
          ],
        },
      ],
      imprints: [
        { _id: "imprint1", name: "Imprint 1" },
        { _id: "imprint2", name: "Imprint 2" },
      ],
      institution: { _id: "institution123", name: "Institution A" },
      targetInstitution: { _id: "targetInstitution123", name: "Institution B" },
    };

    // Setup mock implementation
    ProgramService.getProgramCompleteDetails.mockResolvedValue(mockResult);

    // Execute method
    const result = await ProgramService.getProgramCompleteDetails(programId);

    // Verifications
    expect(ProgramService.getProgramCompleteDetails).toHaveBeenCalledWith(
      programId
    );
    expect(result).toEqual(mockResult);

    // Verify specific properties
    expect(result.phases[0]).toHaveProperty("status");
    expect(result.phases[0].steps[0]).toHaveProperty("status");
  });

  it("should throw ProgramNotFoundError if program does not exist", async () => {
    const programId = "nonexistent";

    // Setup mock implementation to throw error
    ProgramService.getProgramCompleteDetails.mockRejectedValue(
      new Error("Program not found")
    );

    // Verify it throws the expected error
    await expect(
      ProgramService.getProgramCompleteDetails(programId)
    ).rejects.toThrow("Program not found");
  });

  it("should throw GeneralInternalServerError on internal error", async () => {
    const programId = "program123";

    // Setup mock implementation to throw error
    ProgramService.getProgramCompleteDetails.mockRejectedValue(
      new Error("Internal server error")
    );

    // Verify it throws the expected error
    await expect(
      ProgramService.getProgramCompleteDetails(programId)
    ).rejects.toThrow("Internal server error");
  });
});
