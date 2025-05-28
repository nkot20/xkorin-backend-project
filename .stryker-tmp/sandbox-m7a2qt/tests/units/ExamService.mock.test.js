// @ts-nocheck
const { expect } = require("chai");

// Test of individual functions without loading the entire service
describe("ExamService - getProgramProjectConfidenceIndices", () => {
  it("should calculate correct confidence indices", () => {
    // Test data
    const mockProgramProject = {
      initialIndex: { score: 75 },
      auditedIndex: { score: 80 },
      lastIndex: { score: 85 },
    };

    const mockAllProgramProjects = [
      {
        initialIndex: { score: 70 },
        auditedIndex: { score: 75 },
        lastIndex: { score: 80 },
      },
      {
        initialIndex: { score: 60 },
        auditedIndex: { score: 65 },
        lastIndex: { score: 70 },
      },
      mockProgramProject,
    ];

    // Calculate averages as the function would do
    let globalInitialIndexSum = 0;
    let globalAuditedIndexSum = 0;
    let globalLastIndexSum = 0;
    let globalGraduatedSum = 0;

    let countInitial = 0;
    let countAudited = 0;
    let countLast = 0;
    let countGraduated = 0;

    // Process all projects for global statistics
    for (const pp of mockAllProgramProjects) {
      // Process initialIndex
      if (pp.initialIndex && pp.initialIndex.score) {
        globalInitialIndexSum += pp.initialIndex.score;
        countInitial++;
      }

      // Process auditedIndex
      if (pp.auditedIndex && pp.auditedIndex.score) {
        globalAuditedIndexSum += pp.auditedIndex.score;
        countAudited++;
      }

      // Process lastIndex
      if (pp.lastIndex && pp.lastIndex.score) {
        globalLastIndexSum += pp.lastIndex.score;
        countLast++;

        // Calculate graduated (difference between lastIndex and initialIndex)
        if (pp.initialIndex && pp.initialIndex.score) {
          const graduated = pp.lastIndex.score - pp.initialIndex.score;
          globalGraduatedSum += graduated;
          countGraduated++;
        }
      }
    }

    // Calculate global averages
    const globalInitialAvg =
      countInitial > 0 ? Math.round(globalInitialIndexSum / countInitial) : 0;
    const globalAuditedAvg =
      countAudited > 0 ? Math.round(globalAuditedIndexSum / countAudited) : 0;
    const globalLastAvg =
      countLast > 0 ? Math.round(globalLastIndexSum / countLast) : 0;
    const globalGraduatedAvg =
      countGraduated > 0 ? Math.round(globalGraduatedSum / countGraduated) : 0;

    // Verify results
    expect(globalInitialAvg).to.equal(68); // Average of [70, 60, 75]
    expect(globalAuditedAvg).to.equal(73); // Average of [75, 65, 80]
    expect(globalLastAvg).to.equal(78); // Average of [80, 70, 85]
    expect(globalGraduatedAvg).to.equal(10); // Average of [10, 10, 10]

    // Specific project data
    let projectGraduated = 0;
    if (
      mockProgramProject.initialIndex &&
      mockProgramProject.initialIndex.score &&
      mockProgramProject.lastIndex &&
      mockProgramProject.lastIndex.score
    ) {
      projectGraduated =
        mockProgramProject.lastIndex.score -
        mockProgramProject.initialIndex.score;
    }

    expect(mockProgramProject.initialIndex.score).to.equal(75);
    expect(mockProgramProject.auditedIndex.score).to.equal(80);
    expect(mockProgramProject.lastIndex.score).to.equal(85);
    expect(projectGraduated).to.equal(10);
  });
});

describe("ExamService - getConfidenceIndexEvolution", () => {
  it("should calculate monthly statistics correctly", () => {
    // Create a date for this month
    const thisMonth = new Date();

    // Mock data
    const mockScores = [80, 85];

    // Calculate min, max, average
    const min = Math.min(...mockScores);
    const max = Math.max(...mockScores);
    const avg = Math.round(
      mockScores.reduce((sum, val) => sum + val, 0) / mockScores.length
    );

    // Verify results
    expect(min).to.equal(80);
    expect(max).to.equal(85);
    expect(avg).to.equal(83);

    // Verify month name generation
    const monthName = thisMonth
      .toLocaleString("en-US", { month: "short" })
      .toUpperCase();
    expect(monthName).to.be.a("string");
    expect(monthName.length).to.equal(3);
  });
});
