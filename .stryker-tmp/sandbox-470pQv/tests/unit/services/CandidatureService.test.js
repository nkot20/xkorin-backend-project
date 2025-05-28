// @ts-nocheck
const candidatureService = require("../../../services/CandidatureService");
const candidatureRepository = require("../../../repositories/CandidatureRepository");
const { UserNotFoundError } = require("../../../exceptions");

// Mock the repository
jest.mock("../../../repositories/CandidatureRepository");
jest.mock("../../../logger", () => ({
  error: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn(),
}));

describe("CandidatureService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getUserAppliedPrograms", () => {
    const mockUsagerId = "user123";
    const mockUsager = {
      _id: mockUsagerId,
      user_id: ["user456"],
      mobile_no: "1234567890",
    };
    const mockUser = {
      _id: "user456",
      email: "test@example.com",
      mobile_no: "9876543210",
    };
    const mockProjects = [
      {
        _id: "project1",
        usagerId: mockUsagerId,
        title: "Project 1",
      },
      {
        _id: "project2",
        usagerId: mockUsagerId,
        title: "Project 2",
      },
    ];
    const mockProgramProjects = [
      {
        _id: "pp1",
        programId: {
          _id: "program1",
          name: "Program 1",
          acronym: "P1",
          status: "Open",
          startDate: new Date("2023-01-01"),
          endDate: new Date("2023-12-31"),
        },
        projectId: "project1",
        phases_status: [
          {
            phaseId: "phase1",
            status: "in_progress",
            steps: [
              { stepId: "step1", status: "in_progress" },
              { stepId: "step2", status: "failed" },
            ],
          },
          {
            phaseId: "phase2",
            status: "failed",
            steps: [
              { stepId: "step3", status: "failed" },
              { stepId: "step4", status: "failed" },
            ],
          },
        ],
        initialIndex: { examId: "exam1", score: 75 },
        auditedIndex: null,
        lastIndex: { examId: "exam2", score: 80 },
      },
      {
        _id: "pp2",
        programId: {
          _id: "program2",
          name: "Program 2",
          acronym: "P2",
          status: "Closed",
          startDate: new Date("2022-01-01"),
          endDate: new Date("2022-12-31"),
        },
        projectId: "project2",
        phases_status: [
          {
            phaseId: "phase3",
            status: "completed",
            steps: [
              { stepId: "step5", status: "completed" },
              { stepId: "step6", status: "completed" },
            ],
          },
          {
            phaseId: "phase4",
            status: "in_progress",
            steps: [
              { stepId: "step7", status: "in_progress" },
              { stepId: "step8", status: "failed" },
            ],
          },
        ],
        initialIndex: { examId: "exam3", score: 60 },
        auditedIndex: { examId: "exam4", score: 70 },
        lastIndex: { examId: "exam5", score: 85 },
      },
    ];
    const mockParticipant = {
      _id: "participant1",
      email: "test@example.com",
      programId: "program1",
      status: "REGISTERED",
    };

    it("should throw UserNotFoundError if user does not exist", async () => {
      // Mock the repository to return null for findUsagerById
      candidatureRepository.findUsagerById.mockResolvedValue(null);

      // Test that the service throws UserNotFoundError
      await expect(
        candidatureService.getUserAppliedPrograms(mockUsagerId)
      ).rejects.toThrow(UserNotFoundError);

      // Verify that repository methods were called correctly
      expect(candidatureRepository.findUsagerById).toHaveBeenCalledWith(
        mockUsagerId
      );
      expect(candidatureRepository.getUserFromUsager).not.toHaveBeenCalled();
    });

    it("should return empty list if user has no projects", async () => {
      // Mock repository responses
      candidatureRepository.findUsagerById.mockResolvedValue(mockUsager);
      candidatureRepository.getUserFromUsager.mockResolvedValue(mockUser);
      candidatureRepository.findProjectsByUsagerId.mockResolvedValue([]);
      candidatureRepository.findProgramProjectsByProjectIds.mockResolvedValue(
        []
      );

      // Call the service
      const result = await candidatureService.getUserAppliedPrograms(
        mockUsagerId
      );

      // Verify the result
      expect(result).toEqual({
        count: 0,
        data: [],
      });

      // Verify that repository methods were called correctly
      expect(candidatureRepository.findUsagerById).toHaveBeenCalledWith(
        mockUsagerId
      );
      expect(candidatureRepository.getUserFromUsager).toHaveBeenCalledWith(
        mockUsager
      );
      expect(candidatureRepository.findProjectsByUsagerId).toHaveBeenCalledWith(
        mockUsagerId
      );
      expect(
        candidatureRepository.findProgramProjectsByProjectIds
      ).toHaveBeenCalledWith([]);
    });

    it("should return program applications with their statuses", async () => {
      // Mock repository responses
      candidatureRepository.findUsagerById.mockResolvedValue(mockUsager);
      candidatureRepository.getUserFromUsager.mockResolvedValue(mockUser);
      candidatureRepository.findProjectsByUsagerId.mockResolvedValue(
        mockProjects
      );
      candidatureRepository.findProgramProjectsByProjectIds.mockResolvedValue(
        mockProgramProjects
      );
      candidatureRepository.findParticipant
        .mockResolvedValueOnce(mockParticipant)
        .mockResolvedValueOnce(null); // First call returns participant, second call returns null

      // Call the service
      const result = await candidatureService.getUserAppliedPrograms(
        mockUsagerId
      );

      // Verify the result
      expect(result.count).toBe(2);
      expect(result.data).toHaveLength(2);

      // Check first program data
      expect(result.data[0]).toEqual(
        expect.objectContaining({
          programId: "program1",
          programName: "Program 1",
          programAcronym: "P1",
          programStatus: "Open",
          projectId: "project1",
          projectTitle: "Project 1",
          applicationStatus: "REGISTERED",
          completedPhases: 0,
          totalPhases: 2,
          hasInitialIndex: true,
          hasAuditedIndex: false,
          hasLastIndex: true,
        })
      );

      // Check second program data
      expect(result.data[1]).toEqual(
        expect.objectContaining({
          programId: "program2",
          programName: "Program 2",
          programAcronym: "P2",
          programStatus: "Closed",
          projectId: "project2",
          projectTitle: "Project 2",
          applicationStatus: "unknown",
          completedPhases: 1,
          totalPhases: 2,
          hasInitialIndex: true,
          hasAuditedIndex: true,
          hasLastIndex: true,
        })
      );

      // Verify that repository methods were called correctly
      expect(candidatureRepository.findUsagerById).toHaveBeenCalledWith(
        mockUsagerId
      );
      expect(candidatureRepository.getUserFromUsager).toHaveBeenCalledWith(
        mockUsager
      );
      expect(candidatureRepository.findProjectsByUsagerId).toHaveBeenCalledWith(
        mockUsagerId
      );
      expect(
        candidatureRepository.findProgramProjectsByProjectIds
      ).toHaveBeenCalledWith(["project1", "project2"]);

      // Verify participant queries
      expect(candidatureRepository.findParticipant).toHaveBeenCalledTimes(2);
      expect(candidatureRepository.findParticipant).toHaveBeenNthCalledWith(1, {
        programId: "program1",
        email: "test@example.com",
        tel: "9876543210",
      });
      expect(candidatureRepository.findParticipant).toHaveBeenNthCalledWith(2, {
        programId: "program2",
        email: "test@example.com",
        tel: "9876543210",
      });
    });

    it("should handle errors properly", async () => {
      // Mock repository to throw an error
      const mockError = new Error("Database error");
      candidatureRepository.findUsagerById.mockRejectedValue(mockError);

      // Test that the service throws the same error
      await expect(
        candidatureService.getUserAppliedPrograms(mockUsagerId)
      ).rejects.toThrow(mockError);

      // Verify that repository method was called
      expect(candidatureRepository.findUsagerById).toHaveBeenCalledWith(
        mockUsagerId
      );
    });
  });
});
