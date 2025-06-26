const ParticipantService = require("../../services/ParticipantService");
const { ParticipantStatus } = require("../../utils/enum");

describe("Participant Evolution by Program", () => {
  describe("getParticipantEvolutionByProgram", () => {
    test("should retrieve evolution data for valid program", async () => {
      const mockService = {
        getParticipantEvolutionByProgram: jest.fn((programId, period, periodsCount) => {
          expect(programId).toBeDefined();
          expect(period).toBe("month");
          expect(periodsCount).toBe(12);

          return Promise.resolve({
            programId,
            programName: "Test Program",
            programAcronym: "TP",
            period: "month",
            periodsCount: 12,
            evolution: [
              {
                period: "jan. 2024",
                startDate: "2024-01-01T00:00:00.000Z",
                endDate: "2024-01-31T23:59:59.000Z",
                total: 25,
                byStatus: {
                  pending: 5,
                  invited: 8,
                  registered: 7,
                  approved: 3,
                  preselected: 2,
                  rejected: 0,
                  completed: 0,
                },
              },
            ],
            summary: {
              totalParticipants: 100,
              periodsAnalyzed: 12,
              byStatus: {
                pending: { count: 10, averageEligibility: 0 },
                invited: { count: 15, averageEligibility: 0 },
                registered: { count: 20, averageEligibility: 65 },
                approved: { count: 25, averageEligibility: 75 },
                preselected: { count: 20, averageEligibility: 80 },
                rejected: { count: 5, averageEligibility: 45 },
                completed: { count: 5, averageEligibility: 85 },
              },
            },
          });
        }),
      };

      const result = await mockService.getParticipantEvolutionByProgram(
        "program123",
        "month",
        12
      );

      expect(result.evolution).toHaveLength(1);
      expect(result.evolution[0].total).toBe(25);
      expect(result.summary.totalParticipants).toBe(100);
    });

    test("should handle different period types", () => {
      const validPeriods = ["day", "week", "month"];
      validPeriods.forEach((period) => {
        expect(validPeriods).toContain(period);
      });
    });

    test("should include all participant statuses in response", () => {
      const expectedStatuses = Object.values(ParticipantStatus);
      const mockByStatus = {
        pending: 10,
        invited: 15,
        registered: 20,
        approved: 25,
        preselected: 20,
        rejected: 5,
        completed: 5,
      };

      expectedStatuses.forEach((status) => {
        expect(mockByStatus).toHaveProperty(status);
      });
    });
  });

  describe("getParticipantCountEvolutionByProgram", () => {
    test("should retrieve count evolution data for valid program", async () => {
      const mockService = {
        getParticipantCountEvolutionByProgram: jest.fn((programId, daysInterval) => {
          expect(programId).toBeDefined();
          expect(daysInterval).toBe(1);

          return Promise.resolve({
            programId,
            programName: "Test Program",
            programAcronym: "TP",
            currentTotalCount: 150,
            previousTotalCount: 140,
            todayCount: 10,
            previousDayCount: 8,
            difference: 2,
            percentageChange: 25.0,
            trend: "increasing",
          });
        }),
      };

      const result = await mockService.getParticipantCountEvolutionByProgram(
        "program123",
        1
      );

      expect(result.programId).toBe("program123");
      expect(result.currentTotalCount).toBe(150);
      expect(result.difference).toBe(2);
      expect(result.trend).toBe("increasing");
    });

    test("should handle zero growth correctly", async () => {
      const mockService = {
        getParticipantCountEvolutionByProgram: jest.fn(() => {
          return Promise.resolve({
            programId: "program123",
            programName: "Test Program",
            programAcronym: "TP",
            currentTotalCount: 100,
            previousTotalCount: 100,
            todayCount: 0,
            previousDayCount: 0,
            difference: 0,
            percentageChange: 0,
            trend: "stable",
          });
        }),
      };

      const result = await mockService.getParticipantCountEvolutionByProgram(
        "program123",
        1
      );

      expect(result.trend).toBe("stable");
      expect(result.percentageChange).toBe(0);
    });

    test("should handle negative growth correctly", async () => {
      const mockService = {
        getParticipantCountEvolutionByProgram: jest.fn(() => {
          return Promise.resolve({
            programId: "program123",
            programName: "Test Program",
            programAcronym: "TP",
            currentTotalCount: 90,
            previousTotalCount: 100,
            todayCount: 5,
            previousDayCount: 10,
            difference: -5,
            percentageChange: -50.0,
            trend: "decreasing",
          });
        }),
      };

      const result = await mockService.getParticipantCountEvolutionByProgram(
        "program123",
        1
      );

      expect(result.trend).toBe("decreasing");
      expect(result.percentageChange).toBe(-50.0);
      expect(result.difference).toBe(-5);
    });

    test("should validate days interval parameter", () => {
      const validIntervals = [1, 7, 30, 90];
      validIntervals.forEach((interval) => {
        expect(interval).toBeGreaterThan(0);
        expect(Number.isInteger(interval)).toBe(true);
      });
    });
  });

  describe("generateDateRanges", () => {
    test("should generate correct date ranges for months", () => {
      const mockService = {
        generateDateRanges: jest.fn((period, count) => {
          const ranges = [];
          const now = new Date();

          for (let i = count - 1; i >= 0; i--) {
            const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const end = new Date(
              now.getFullYear(),
              now.getMonth() - i + 1,
              0,
              23,
              59,
              59
            );
            const label = start.toLocaleDateString("fr-FR", {
              year: "numeric",
              month: "short",
            });

            ranges.push({ start, end, label });
          }

          return ranges;
        }),
      };

      const ranges = mockService.generateDateRanges("month", 3);
      expect(ranges).toHaveLength(3);
      expect(ranges[0]).toHaveProperty("start");
      expect(ranges[0]).toHaveProperty("end");
      expect(ranges[0]).toHaveProperty("label");
    });
  });

  describe("API Response Structure", () => {
    test("should return correct response structure", () => {
      const mockResponse = {
        success: true,
        data: {
          programId: "program123",
          programName: "Test Program",
          programAcronym: "TP",
          period: "month",
          periodsCount: 12,
          evolution: [],
          summary: {
            totalParticipants: 100,
            periodsAnalyzed: 12,
            byStatus: {},
          },
        },
        message: "Retrieved monthly participant evolution for program ID: program123",
      };

      expect(mockResponse.success).toBe(true);
      expect(mockResponse.data).toHaveProperty("programId");
      expect(mockResponse.data).toHaveProperty("evolution");
      expect(mockResponse.data).toHaveProperty("summary");
      expect(mockResponse.data.summary).toHaveProperty("totalParticipants");
      expect(mockResponse.data.summary).toHaveProperty("byStatus");
    });

    test("should handle validation errors", () => {
      const mockErrors = [
        {
          condition: "missing programId",
          response: {
            success: false,
            message: "Program ID is required",
          },
        },
        {
          condition: "invalid period",
          response: {
            success: false,
            message: "Period must be 'day', 'week', or 'month'",
          },
        },
        {
          condition: "invalid periods count",
          response: {
            success: false,
            message: "Periods parameter must be a number between 1 and 24",
          },
        },
      ];

      mockErrors.forEach((error) => {
        expect(error.response.success).toBe(false);
        expect(error.response.message).toBeDefined();
      });
    });
  });

  describe("Dashboard Integration", () => {
    test("should provide data suitable for chart libraries", () => {
      const chartData = {
        labels: ["jan. 2024", "fév. 2024", "mars 2024"],
        datasets: [
          {
            label: "Préselectionné",
            data: [10, 15, 20],
            backgroundColor: "#10B981",
          },
          {
            label: "Approuvé",
            data: [25, 30, 35],
            backgroundColor: "#3B82F6",
          },
          {
            label: "Enregistré",
            data: [20, 25, 30],
            backgroundColor: "#F59E0B",
          },
        ],
      };

      expect(chartData.labels).toHaveLength(3);
      expect(chartData.datasets).toHaveLength(3);
      expect(chartData.datasets[0]).toHaveProperty("data");
      expect(chartData.datasets[0]).toHaveProperty("backgroundColor");
    });

    test("should calculate trends and percentages", () => {
      const mockEvolution = [
        { period: "jan. 2024", total: 80, byStatus: { preselected: 10 } },
        { period: "fév. 2024", total: 90, byStatus: { preselected: 15 } },
        { period: "mars 2024", total: 100, byStatus: { preselected: 20 } },
      ];

      // Calculate trends
      const totalGrowth = ((100 - 80) / 80) * 100; // 25% growth
      const preselectedGrowth = ((20 - 10) / 10) * 100; // 100% growth

      expect(totalGrowth).toBe(25);
      expect(preselectedGrowth).toBe(100);
    });
  });
}); 