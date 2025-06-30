const ActivitySectorService = require("../../services/ActivitySectorService");
const ProgramProject = require("../../models/ProgramProject");
const ActivitySectorsByProgramFetchFailedError = require("../../exceptions/activitySector/ActivitySectorsByProgramFetchFailedError");
const ProgramNotFoundError = require("../../exceptions/programs/ProgramNotFoundError");
const mongoose = require("mongoose");

// Mock the models and logger
jest.mock("../../models/ProgramProject");
jest.mock("../../logger");

describe("ActivitySectorService - getActivitySectorsByProgram", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockProgramId = new mongoose.Types.ObjectId();

  describe("Success cases", () => {
    test("should return activity sectors with count for valid program", async () => {
      // Mock data
      const mockAggregationResult = [
        {
          _id: new mongoose.Types.ObjectId(),
          "ACTIVITY_SECTOR.Title.fr": "Technologie",
          "ACTIVITY_SECTOR.Title.en": "Technology",
          number: 5,
        },
        {
          _id: new mongoose.Types.ObjectId(),
          "ACTIVITY_SECTOR.Title.fr": "Commerce",
          "ACTIVITY_SECTOR.Title.en": "Commerce",
          number: 3,
        },
      ];

      // Mock countDocuments to return a positive count
      ProgramProject.countDocuments.mockResolvedValue(8);
      
      // Mock aggregate
      ProgramProject.aggregate.mockResolvedValue(mockAggregationResult);

      const result = await ActivitySectorService.getActivitySectorsByProgram(
        mockProgramId.toString()
      );

      expect(result).toEqual(mockAggregationResult);
      expect(ProgramProject.countDocuments).toHaveBeenCalledWith({
        programId: mockProgramId.toString(),
      });
      expect(ProgramProject.aggregate).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            $match: {
              programId: mockProgramId,
            },
          }),
        ])
      );
    });

    test("should return empty array when program has no activity sectors", async () => {
      // Mock countDocuments to return a positive count
      ProgramProject.countDocuments.mockResolvedValue(2);
      
      // Mock aggregate to return empty array
      ProgramProject.aggregate.mockResolvedValue([]);

      const result = await ActivitySectorService.getActivitySectorsByProgram(
        mockProgramId.toString()
      );

      expect(result).toEqual([]);
      expect(ProgramProject.countDocuments).toHaveBeenCalledWith({
        programId: mockProgramId.toString(),
      });
    });
  });

  describe("Error cases", () => {
    test("should throw ProgramNotFoundError when program has no projects", async () => {
      // Mock countDocuments to return 0
      ProgramProject.countDocuments.mockResolvedValue(0);

      await expect(
        ActivitySectorService.getActivitySectorsByProgram(mockProgramId.toString())
      ).rejects.toThrow(ProgramNotFoundError);

      expect(ProgramProject.countDocuments).toHaveBeenCalledWith({
        programId: mockProgramId.toString(),
      });
      expect(ProgramProject.aggregate).not.toHaveBeenCalled();
    });

    test("should throw ActivitySectorsByProgramFetchFailedError when countDocuments fails", async () => {
      // Mock countDocuments to throw an error
      ProgramProject.countDocuments.mockRejectedValue(new Error("Database error"));

      await expect(
        ActivitySectorService.getActivitySectorsByProgram(mockProgramId.toString())
      ).rejects.toThrow(ActivitySectorsByProgramFetchFailedError);

      expect(ProgramProject.countDocuments).toHaveBeenCalledWith({
        programId: mockProgramId.toString(),
      });
    });

    test("should throw ActivitySectorsByProgramFetchFailedError when aggregate fails", async () => {
      // Mock countDocuments to return a positive count
      ProgramProject.countDocuments.mockResolvedValue(5);
      
      // Mock aggregate to throw an error
      ProgramProject.aggregate.mockRejectedValue(new Error("Aggregation error"));

      await expect(
        ActivitySectorService.getActivitySectorsByProgram(mockProgramId.toString())
      ).rejects.toThrow(ActivitySectorsByProgramFetchFailedError);

      expect(ProgramProject.countDocuments).toHaveBeenCalledWith({
        programId: mockProgramId.toString(),
      });
      expect(ProgramProject.aggregate).toHaveBeenCalled();
    });
  });

  describe("Aggregation pipeline", () => {
    test("should create correct aggregation pipeline", async () => {
      // Mock countDocuments to return a positive count
      ProgramProject.countDocuments.mockResolvedValue(3);
      
      // Mock aggregate
      ProgramProject.aggregate.mockResolvedValue([]);

      await ActivitySectorService.getActivitySectorsByProgram(mockProgramId.toString());

      const expectedPipeline = [
        {
          $match: {
            programId: mockProgramId,
          },
        },
        {
          $lookup: {
            from: "projects",
            localField: "projectId",
            foreignField: "_id",
            as: "project",
          },
        },
        {
          $unwind: "$project",
        },
        {
          $lookup: {
            from: "activitysectors",
            localField: "project.activitySector",
            foreignField: "_id",
            as: "activitySector",
          },
        },
        {
          $unwind: "$activitySector",
        },
        {
          $group: {
            _id: "$activitySector._id",
            titleFr: { $first: "$activitySector.ACTIVITY_SECTOR.Title.fr" },
            titleEn: { $first: "$activitySector.ACTIVITY_SECTOR.Title.en" },
            count: { $sum: 1 },
          },
        },
        {
          $project: {
            _id: 1,
            "ACTIVITY_SECTOR.Title.fr": "$titleFr",
            "ACTIVITY_SECTOR.Title.en": "$titleEn",
            number: "$count",
          },
        },
        {
          $sort: { number: -1 },
        },
      ];

      expect(ProgramProject.aggregate).toHaveBeenCalledWith(expectedPipeline);
    });
  });
}); 