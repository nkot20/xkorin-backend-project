// @ts-nocheck
const mongoose = require("mongoose");
const ImprintRepository = require("../../repositories/ImprintRepository");
const Variable = require("../../models/Variable");
const Question = require("../../models/Question");
const Option = require("../../models/Option");
const Answer = require("../../models/Answer");
const Exam = require("../../models/Exam");
const ImprintCalculationFailedError = require("../../exceptions/imprints/ImprintCalculationFailedError");
const logger = require("../../logger");

// Mock all dependencies
jest.mock("../../models/Variable");
jest.mock("../../models/Question");
jest.mock("../../models/Option");
jest.mock("../../models/Answer");
jest.mock("../../models/Exam");
jest.mock("../../logger");

// Separately mock the calculatePopulationImprint method
jest
  .spyOn(ImprintRepository, "calculatePopulationImprint")
  .mockImplementation();

describe("ImprintRepository - calculatePopulationImprintForExam", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("calculatePopulationImprintForExam", () => {
    const mockImprintId = "imprint123";
    const mockExamId = "exam123";

    // Mocked data for normal case
    const mockImportances = {
      variable1: { sum: 7, count: 1 },
      variable2: { sum: 14, count: 2 },
      variable3: { sum: 21, count: 3 },
    };

    // Mocked variables
    const mockVariables = [
      { _id: "variable1", parent: null },
      { _id: "variable2", parent: "parent1" },
      { _id: "variable3", parent: null },
      { _id: "variable4", parent: "variable1" }, // Child variable of variable1
      { _id: "variable5", parent: null },
    ];

    // Mocked questions
    const mockQuestions = [
      { _id: "question1", variableId: "variable1", weighting: false },
      { _id: "question2", variableId: "variable2", weighting: false },
      { _id: "question3", variableId: "variable3", weighting: false },
      { _id: "question4", variableId: "variable5", weighting: false },
    ];

    // Mocked answers
    const mockAnswers = [
      {
        _id: "answer1",
        questionId: "question1",
        optionId: "option1",
        examId: mockExamId,
      },
      {
        _id: "answer2",
        questionId: "question2",
        optionId: "option2",
        examId: mockExamId,
      },
      {
        _id: "answer3",
        questionId: "question3",
        optionId: "option3",
        examId: mockExamId,
      },
      {
        _id: "answer4",
        questionId: "question4",
        optionId: "option4",
        examId: mockExamId,
      },
    ];

    // Mocked options
    const mockOptions = [
      { _id: "option1", value: 5 },
      { _id: "option2", value: 6 },
      { _id: "option3", value: 7 },
      { _id: "option4", value: 4 },
    ];

    it("should correctly calculate the imprint value", async () => {
      // Configure mocks
      ImprintRepository.calculatePopulationImprint.mockResolvedValue({
        importances: mockImportances,
      });

      Variable.find.mockResolvedValue(mockVariables);
      Question.find.mockResolvedValue(mockQuestions);
      Answer.find.mockResolvedValue(mockAnswers);
      Option.find.mockResolvedValue(mockOptions);

      // Expected calculation values
      const expectedSumProd =
        5 * 7 + // option1.value * importances['variable1'].sum/count
        6 * 7 + // option2.value * importances['variable2'].sum/count
        7 * 7; // option3.value * importances['variable3'].sum/count

      const expectedTotalPound = 7 + 7 + 7; // Sum of all importance values (7 for each variable)

      const expectedImprintValue =
        (expectedSumProd / expectedTotalPound / 7) * 1216;

      // Execute the method
      const result = await ImprintRepository.calculatePopulationImprintForExam(
        mockImprintId,
        mockExamId
      );

      // Verify the result
      expect(result).toEqual({
        imprintId: mockImprintId,
        examId: mockExamId,
        imprintValue: expectedImprintValue,
        calculationDetails: {
          sumProd: expectedSumProd,
          totalPound: expectedTotalPound,
          numberOfAnswers: mockAnswers.length,
          numberOfQuestions: mockQuestions.length,
        },
      });

      // Verify method calls
      expect(ImprintRepository.calculatePopulationImprint).toHaveBeenCalled();
      expect(Variable.find).toHaveBeenCalledWith({ imprintId: mockImprintId });
      expect(Question.find).toHaveBeenCalledWith({
        variableId: { $in: expect.any(Array) },
        weighting: false,
      });
      expect(Answer.find).toHaveBeenCalledWith({
        examId: mockExamId,
        questionId: { $in: expect.any(Array) },
      });
      expect(Option.find).toHaveBeenCalledWith({
        _id: { $in: expect.any(Array) },
      });
    });

    it("should return zero for the imprint value when there are no answers", async () => {
      // Configure mocks
      ImprintRepository.calculatePopulationImprint.mockResolvedValue({
        importances: mockImportances,
      });

      Variable.find.mockResolvedValue(mockVariables);
      Question.find.mockResolvedValue(mockQuestions);
      Answer.find.mockResolvedValue([]); // No answers
      Option.find.mockResolvedValue([]);

      // Execute
      const result = await ImprintRepository.calculatePopulationImprintForExam(
        mockImprintId,
        mockExamId
      );

      // Verify
      expect(result.imprintValue).toBe(0);
      expect(result.calculationDetails.sumProd).toBe(0);
      expect(result.calculationDetails.totalPound).toBe(0);
    });

    it("should handle the case where an option is not found", async () => {
      // Configure
      ImprintRepository.calculatePopulationImprint.mockResolvedValue({
        importances: mockImportances,
      });

      Variable.find.mockResolvedValue(mockVariables);
      Question.find.mockResolvedValue(mockQuestions);
      Answer.find.mockResolvedValue(mockAnswers);

      // Missing one option
      Option.find.mockResolvedValue([
        mockOptions[0],
        mockOptions[1],
        // mockOptions[2] is missing
        mockOptions[3],
      ]);

      // Execute
      const result = await ImprintRepository.calculatePopulationImprintForExam(
        mockImprintId,
        mockExamId
      );

      // Expected values with missing option
      const expectedSumProd = 5 * 7 + 6 * 7; // Only the first two options contribute
      const expectedTotalPound = 7 + 7;
      const expectedImprintValue =
        (expectedSumProd / expectedTotalPound / 7) * 1216;

      // Verify
      expect(result.imprintValue).toBeCloseTo(expectedImprintValue);
      expect(logger.warn).toHaveBeenCalledWith(
        expect.stringContaining("Option option3 not found")
      );
    });

    it("should handle the case where a variable has no importance value", async () => {
      // Configure - only two variables have importance values
      ImprintRepository.calculatePopulationImprint.mockResolvedValue({
        importances: {
          variable1: { sum: 7, count: 1 },
          variable2: { sum: 14, count: 2 },
          // variable3 has no importance
        },
      });

      Variable.find.mockResolvedValue(mockVariables);
      Question.find.mockResolvedValue(mockQuestions);
      Answer.find.mockResolvedValue(mockAnswers);
      Option.find.mockResolvedValue(mockOptions);

      // Execute
      const result = await ImprintRepository.calculatePopulationImprintForExam(
        mockImprintId,
        mockExamId
      );

      // Expected values with missing importance
      const expectedSumProd = 5 * 7 + 6 * 7; // Only the first two variables contribute
      const expectedTotalPound = 7 + 7;
      const expectedImprintValue =
        (expectedSumProd / expectedTotalPound / 7) * 1216;

      // Verify
      expect(result.imprintValue).toBeCloseTo(expectedImprintValue);
      expect(logger.warn).toHaveBeenCalledWith(
        expect.stringContaining("No importance found for variable variable3")
      );
    });

    it("should throw ImprintCalculationFailedError on error", async () => {
      // Configure - simulate an error
      ImprintRepository.calculatePopulationImprint.mockRejectedValue(
        new Error("Calculation failed")
      );

      // Execute and verify
      await expect(
        ImprintRepository.calculatePopulationImprintForExam(
          mockImprintId,
          mockExamId
        )
      ).rejects.toThrow(ImprintCalculationFailedError);

      expect(logger.error).toHaveBeenCalled();
    });

    it("should correctly identify leaf variables", async () => {
      // Configure - variables with parent-child relationships
      const mockHierarchyVariables = [
        { _id: "parent1", parent: null },
        { _id: "child1", parent: "parent1" },
        { _id: "child2", parent: "parent1" },
        { _id: "grandchild1", parent: "child1" },
      ];

      ImprintRepository.calculatePopulationImprint.mockResolvedValue({
        importances: mockImportances,
      });

      Variable.find.mockResolvedValue(mockHierarchyVariables);
      Question.find.mockResolvedValue([
        { _id: "q1", variableId: "grandchild1", weighting: false },
        { _id: "q2", variableId: "child2", weighting: false },
      ]);

      const mockLeafAnswers = [
        { _id: "a1", questionId: "q1", optionId: "opt1", examId: mockExamId },
        { _id: "a2", questionId: "q2", optionId: "opt2", examId: mockExamId },
      ];

      Answer.find.mockResolvedValue(mockLeafAnswers);
      Option.find.mockResolvedValue([
        { _id: "opt1", value: 3 },
        { _id: "opt2", value: 4 },
      ]);

      // Execute
      await ImprintRepository.calculatePopulationImprintForExam(
        mockImprintId,
        mockExamId
      );

      // Verify that only leaf variables were considered
      expect(Question.find).toHaveBeenCalledWith({
        variableId: expect.arrayContaining(["grandchild1", "child2"]),
        weighting: false,
      });

      // We should not see parent1 or child1 (which has a child) in the list
      expect(Question.find).not.toHaveBeenCalledWith(
        expect.objectContaining({
          variableId: expect.arrayContaining(["parent1", "child1"]),
        })
      );
    });

    it("should correctly handle different importance values for each variable", async () => {
      // Configure - varied importances
      const variedImportances = {
        variable1: { sum: 3, count: 1 }, // Importance = 3
        variable2: { sum: 10, count: 2 }, // Importance = 5
        variable3: { sum: 30, count: 3 }, // Importance = 10
      };

      ImprintRepository.calculatePopulationImprint.mockResolvedValue({
        importances: variedImportances,
      });

      Variable.find.mockResolvedValue(mockVariables);
      Question.find.mockResolvedValue(mockQuestions);
      Answer.find.mockResolvedValue(mockAnswers);
      Option.find.mockResolvedValue(mockOptions);

      // Execute
      const result = await ImprintRepository.calculatePopulationImprintForExam(
        mockImprintId,
        mockExamId
      );

      // Expected values with varied importances
      const expectedSumProd =
        5 * 3 + // option1.value * importances['variable1'].sum/count
        6 * 5 + // option2.value * importances['variable2'].sum/count
        7 * 10; // option3.value * importances['variable3'].sum/count

      const expectedTotalPound = 3 + 5 + 10; // Sum of importances
      const expectedImprintValue =
        (expectedSumProd / expectedTotalPound / 7) * 1216;

      // Verify
      expect(result.imprintValue).toBeCloseTo(expectedImprintValue);
      expect(result.calculationDetails.sumProd).toBe(expectedSumProd);
      expect(result.calculationDetails.totalPound).toBe(expectedTotalPound);
    });

    it("should correctly handle the case where totalPound is zero", async () => {
      // Configure - no importances
      ImprintRepository.calculatePopulationImprint.mockResolvedValue({
        importances: {}, // No importances
      });

      Variable.find.mockResolvedValue(mockVariables);
      Question.find.mockResolvedValue(mockQuestions);
      Answer.find.mockResolvedValue(mockAnswers);
      Option.find.mockResolvedValue(mockOptions);

      // Execute
      const result = await ImprintRepository.calculatePopulationImprintForExam(
        mockImprintId,
        mockExamId
      );

      // Verify
      expect(result.imprintValue).toBe(0); // Should be zero if totalPound is zero
      expect(result.calculationDetails.totalPound).toBe(0);
    });

    it("should log important information about the process", async () => {
      // Configure
      ImprintRepository.calculatePopulationImprint.mockResolvedValue({
        importances: mockImportances,
      });

      Variable.find.mockResolvedValue(mockVariables);
      Question.find.mockResolvedValue(mockQuestions);
      Answer.find.mockResolvedValue(mockAnswers);
      Option.find.mockResolvedValue(mockOptions);

      // Execute
      await ImprintRepository.calculatePopulationImprintForExam(
        mockImprintId,
        mockExamId
      );

      // Verify logs are called
      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining(
          `Calculating population imprint for exam ${mockExamId}`
        )
      );

      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining("Got importance dictionary")
      );

      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining("Found")
      );

      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining("Calculated imprint value")
      );
    });

    it("should correctly handle extreme option values", async () => {
      // Configure - options with extreme values
      const extremeOptions = [
        { _id: "option1", value: 0 }, // Minimum value
        { _id: "option2", value: 7 }, // Maximum value
      ];

      ImprintRepository.calculatePopulationImprint.mockResolvedValue({
        importances: {
          variable1: { sum: 7, count: 1 },
          variable2: { sum: 7, count: 1 },
        },
      });

      Variable.find.mockResolvedValue(mockVariables);
      Question.find.mockResolvedValue([
        { _id: "question1", variableId: "variable1", weighting: false },
        { _id: "question2", variableId: "variable2", weighting: false },
      ]);

      Answer.find.mockResolvedValue([
        {
          _id: "answer1",
          questionId: "question1",
          optionId: "option1",
          examId: mockExamId,
        },
        {
          _id: "answer2",
          questionId: "question2",
          optionId: "option2",
          examId: mockExamId,
        },
      ]);

      Option.find.mockResolvedValue(extremeOptions);

      // Execute
      const result = await ImprintRepository.calculatePopulationImprintForExam(
        mockImprintId,
        mockExamId
      );

      // Expected values
      const expectedSumProd = 0 * 7 + 7 * 7; // 0 + 49 = 49
      const expectedTotalPound = 7 + 7; // 14
      const expectedImprintValue =
        (expectedSumProd / expectedTotalPound / 7) * 1216;

      // Verify
      expect(result.imprintValue).toBeCloseTo(expectedImprintValue);
    });
  });
});
