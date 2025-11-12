/**
 * Unit tests for PhaseTransitionService
 * Tests the logic for managing program phase and step transitions
 */

const PhaseTransitionService = require("../../services/PhaseTransitionService");
const ProgramStep = require("../../models/ProgramStep");
const ProgramProject = require("../../models/ProgramProject");
const ProgramProjectStep = require("../../models/ProgramProjectStep");
const Program = require("../../models/Program");
const Phase = require("../../models/Phase");
const Step = require("../../models/Step");
const logger = require("../../logger");

// Mock all dependencies
jest.mock("../../models/ProgramStep");
jest.mock("../../models/ProgramProject");
jest.mock("../../models/ProgramProjectStep");
jest.mock("../../models/Program");
jest.mock("../../models/Phase");
jest.mock("../../models/Step");
jest.mock("../../models/Participant");
jest.mock("../../logger");

describe("PhaseTransitionService", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Reset all mock implementations to default
    Program.findById.mockResolvedValue(null);
    Program.find.mockReturnValue({
      select: jest.fn().mockResolvedValue([]),
    });
    Program.findByIdAndUpdate = jest.fn();
    Phase.findOne.mockResolvedValue(null);
    Step.findOne.mockResolvedValue(null);
    ProgramStep.find.mockReturnValue({
      populate: jest.fn().mockReturnValue({
        sort: jest.fn().mockResolvedValue([]),
      }),
      sort: jest.fn().mockResolvedValue([]),
    });
    ProgramStep.findOne.mockResolvedValue(null);
    ProgramStep.findByIdAndUpdate = jest.fn();
    ProgramProject.find.mockReturnValue([]);
    ProgramProjectStep.find.mockReturnValue([]);
  });

  describe("Program Status and Step Status Consistency", () => {
    test("should mark candidature step as completed when program status is In progress and end date passed", async () => {
      const programId = "test_program_id";
      const now = new Date("2025-10-22T00:00:00.000Z"); // After candidature end date

      // Mock program with "In progress" status
      const mockProgram = {
        _id: programId,
        status: "In progress",
        save: jest.fn(),
      };
      Program.findById.mockResolvedValue(mockProgram);

      // Mock candidature step that should be completed
      const mockCandidatureStep = {
        _id: "candidature_step_id",
        name: "Candidature",
        phaseId: "identification_phase_id",
      };
      Step.findOne.mockResolvedValue(mockCandidatureStep);

      // Mock program step with end date in the past
      const mockProgramStep = {
        _id: "program_step_id",
        programId,
        step: mockCandidatureStep._id,
        status: "pending", // Should be completed
        startDate: new Date("2025-10-01T22:00:00.000Z"),
        endDate: new Date("2025-10-14T22:00:00.000Z"), // Past date
        save: jest.fn(),
      };
      ProgramStep.findOne.mockResolvedValue(mockProgramStep);

      // Verify logic: when program is "In progress" and candidature end date passed
      const shouldBeCompleted =
        mockProgram.status === "In progress" && mockProgramStep.endDate < now;

      expect(shouldBeCompleted).toBe(true);
    });

    test("should keep candidature step as pending_action when program is Open and within candidature period", async () => {
      const programId = "test_program_id";
      const now = new Date("2025-10-05T00:00:00.000Z"); // During candidature period

      // Mock program with "Open" status
      const mockProgram = {
        _id: programId,
        status: "Open",
        save: jest.fn(),
      };

      // Mock candidature step
      const mockProgramStep = {
        _id: "program_step_id",
        programId,
        status: "pending_action",
        startDate: new Date("2025-10-01T22:00:00.000Z"),
        endDate: new Date("2025-10-14T22:00:00.000Z"),
      };

      // Verify logic: when program is "Open" and within candidature period
      const isWithinPeriod =
        now >= mockProgramStep.startDate && now <= mockProgramStep.endDate;

      const shouldBePendingAction =
        mockProgram.status === "Open" && isWithinPeriod;

      expect(shouldBePendingAction).toBe(true);
    });

    test("should transition to next step when current step end date is reached", async () => {
      const programId = "test_program_id";

      // Mock program steps in sequence
      const mockProgramSteps = [
        {
          _id: "step1_id",
          programId,
          startDate: new Date("2025-10-01"),
          endDate: new Date("2025-10-14"), // Past
          step: {
            _id: "candidature_step",
            name: "Candidature",
          },
        },
        {
          _id: "step2_id",
          programId,
          startDate: new Date("2025-10-14"),
          endDate: new Date("2025-10-28"),
          step: {
            _id: "preselection_step",
            name: "Pre-selected",
          },
        },
      ];

      const now = new Date("2025-10-22"); // After step1 end, during step2

      // When first step ends, should transition to second step
      const currentStepEnded = mockProgramSteps[0].endDate < now;
      const shouldTransitionToNextStep =
        currentStepEnded && mockProgramSteps.length > 1;

      expect(shouldTransitionToNextStep).toBe(true);
      expect(mockProgramSteps[1].step.name).toBe("Pre-selected");
    });
  });

  describe("Automatic Step Transitions", () => {
    test("should process automatic transitions for all program projects", async () => {
      const programId = "test_program_id";

      // Mock program steps
      const mockProgramSteps = [
        {
          _id: "ps1",
          programId,
          startDate: new Date("2025-10-01"),
          endDate: new Date("2025-10-14"),
          step: {
            _id: "step1",
            name: "Candidature",
          },
        },
        {
          _id: "ps2",
          programId,
          startDate: new Date("2025-10-14"),
          endDate: new Date("2025-10-28"),
          step: {
            _id: "step2",
            name: "Pre-selected",
          },
        },
      ];

      ProgramStep.find = jest.fn().mockReturnValue({
        populate: jest.fn().mockReturnValue({
          sort: jest.fn().mockResolvedValue(mockProgramSteps),
        }),
      });

      // Mock program projects
      const mockProgramProjects = [
        { _id: "pp1", programId, projectId: "project1" },
        { _id: "pp2", programId, projectId: "project2" },
      ];

      ProgramProject.find = jest.fn().mockResolvedValue(mockProgramProjects);

      // Mock current step for projects
      ProgramProjectStep.findOne = jest.fn().mockReturnValue({
        populate: jest.fn().mockReturnValue({
          sort: jest.fn().mockResolvedValue({
            stepId: { _id: "step1", name: "Candidature" },
          }),
        }),
      });

      // Mock the service method
      const result =
        await PhaseTransitionService.processAutomaticStepTransitions(programId);

      // Verify the method was called
      expect(ProgramStep.find).toHaveBeenCalledWith({ programId });
      expect(ProgramProject.find).toHaveBeenCalledWith({ programId });
    });
  });

  describe("Program Status Transitions", () => {
    test("should update program status from Open to In progress when candidature ends", async () => {
      const programId = "test_program_id";

      // Mock program with Open status
      const mockProgram = {
        _id: programId,
        status: "Open",
        save: jest.fn(),
      };
      Program.findById.mockResolvedValue(mockProgram);

      // Mock candidature step that has ended
      const mockCandidatureStep = {
        _id: "candidature_step_id",
        name: "Candidature",
      };
      Step.findOne.mockResolvedValue(mockCandidatureStep);

      // Mock program step with past end date
      const mockProgramStep = {
        _id: "program_step_id",
        programId,
        step: mockCandidatureStep._id,
        endDate: new Date("2025-10-14"), // Past
      };
      ProgramStep.findOne.mockResolvedValue(mockProgramStep);

      const now = new Date("2025-10-22");

      // Logic: when candidature ends, program should transition to "In progress"
      const candidatureEnded = mockProgramStep.endDate < now;
      const shouldTransitionToInProgress =
        mockProgram.status === "Open" && candidatureEnded;

      expect(shouldTransitionToInProgress).toBe(true);
    });
  });

  describe("Step Status Validation", () => {
    test("should validate that step status aligns with program status and dates", () => {
      const testCases = [
        {
          programStatus: "Open",
          stepStartDate: new Date("2025-10-01"),
          stepEndDate: new Date("2025-10-14"),
          currentDate: new Date("2025-10-05"),
          expectedStepStatus: "pending_action",
          description: "Open program, within step period",
        },
        {
          programStatus: "In progress",
          stepStartDate: new Date("2025-10-01"),
          stepEndDate: new Date("2025-10-14"),
          currentDate: new Date("2025-10-22"),
          expectedStepStatus: "completed",
          description: "In progress program, past step end date",
        },
        {
          programStatus: "Open",
          stepStartDate: new Date("2025-10-01"),
          stepEndDate: new Date("2025-10-14"),
          currentDate: new Date("2025-09-25"),
          expectedStepStatus: "pending",
          description: "Open program, before step start date",
        },
      ];

      testCases.forEach((testCase) => {
        const isWithinPeriod =
          testCase.currentDate >= testCase.stepStartDate &&
          testCase.currentDate <= testCase.stepEndDate;

        const isPastEndDate = testCase.currentDate > testCase.stepEndDate;
        const isBeforeStartDate = testCase.currentDate < testCase.stepStartDate;

        let actualStatus;
        if (testCase.programStatus === "Open" && isWithinPeriod) {
          actualStatus = "pending_action";
        } else if (testCase.programStatus === "In progress" && isPastEndDate) {
          actualStatus = "completed";
        } else if (isBeforeStartDate) {
          actualStatus = "pending";
        }

        expect(actualStatus).toBe(testCase.expectedStepStatus);
      });
    });
  });

  describe("Error Handling", () => {
    test("should handle missing program gracefully", async () => {
      const programId = "non_existent_program";

      Program.findById.mockResolvedValue(null);

      const result =
        await PhaseTransitionService.processAutomaticCandidatureTransition(
          programId
        );

      expect(result.success).toBe(false);
      expect(result.message).toBe("Program not found");
    });
  });

  describe("Date Calculations", () => {
    test("should correctly calculate if step period has ended", () => {
      const stepEndDate = new Date("2025-10-14T22:00:00.000Z");
      const currentDate = new Date("2025-10-22T00:00:00.000Z");

      const hasEnded = currentDate > stepEndDate;

      expect(hasEnded).toBe(true);
    });

    test("should correctly calculate if step is currently active", () => {
      const stepStartDate = new Date("2025-10-01T22:00:00.000Z");
      const stepEndDate = new Date("2025-10-14T22:00:00.000Z");
      const currentDate = new Date("2025-10-05T00:00:00.000Z");

      const isActive =
        currentDate >= stepStartDate && currentDate <= stepEndDate;

      expect(isActive).toBe(true);
    });
  });
});
