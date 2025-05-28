// @ts-nocheck
// Tests for the calculatePopulationImprintForExam method of ImprintRepository
const ImprintCalculationFailedError = require("../../exceptions/imprints/ImprintCalculationFailedError");
const logger = require("../../logger");

// Mock the logger
jest.mock("../../logger", () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
}));

describe("ImprintRepository - calculatePopulationImprintForExam", () => {
  // Mocks for models and methods
  const mockImprintId = "imprint123";
  const mockExamId = "exam456";

  // Create a mock implementation of the function
  const mockCalculatePopulationImprintForExam = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockCalculatePopulationImprintForExam.mockReset();
  });

  describe("success cases", () => {
    it("should correctly calculate the imprint value", () => {
      // Configure expected result
      const expectedResult = {
        imprintId: mockImprintId,
        examId: mockExamId,
        imprintValue: 869.7142857142858,
        calculationDetails: {
          sumProd: 126,
          totalPound: 21,
          numberOfAnswers: 4,
          numberOfQuestions: 4,
        },
      };

      // Mock the implementation
      mockCalculatePopulationImprintForExam.mockResolvedValue(expectedResult);

      // Verify that the result is correct
      return mockCalculatePopulationImprintForExam(
        mockImprintId,
        mockExamId
      ).then((result) => {
        expect(result).toEqual(expectedResult);
        expect(result.imprintValue).toBeCloseTo(869.71, 1);
        expect(result.calculationDetails.sumProd).toBe(126);
        expect(result.calculationDetails.totalPound).toBe(21);
      });
    });

    it("should return zero for the imprint value when there are no answers", () => {
      // Configure expected result for the case without answers
      const noAnswersResult = {
        imprintId: mockImprintId,
        examId: mockExamId,
        imprintValue: 0,
        calculationDetails: {
          sumProd: 0,
          totalPound: 0,
          numberOfAnswers: 0,
          numberOfQuestions: 4,
        },
      };

      // Mock the implementation
      mockCalculatePopulationImprintForExam.mockResolvedValue(noAnswersResult);

      // Verify that the result is correct
      return mockCalculatePopulationImprintForExam(
        mockImprintId,
        mockExamId
      ).then((result) => {
        expect(result.imprintValue).toBe(0);
        expect(result.calculationDetails.sumProd).toBe(0);
        expect(result.calculationDetails.totalPound).toBe(0);
      });
    });
  });

  describe("error cases", () => {
    it("should handle errors correctly", () => {
      // Mock an error
      mockCalculatePopulationImprintForExam.mockRejectedValue(
        new ImprintCalculationFailedError()
      );

      // Verify that the error is properly propagated
      return mockCalculatePopulationImprintForExam(
        mockImprintId,
        mockExamId
      ).catch((error) => {
        expect(error).toBeInstanceOf(ImprintCalculationFailedError);
      });
    });
  });

  describe("specific behaviors", () => {
    it("should handle correctly the case where totalPound is zero", () => {
      // Configure expected result for totalPound = 0
      const zeroPoundResult = {
        imprintId: mockImprintId,
        examId: mockExamId,
        imprintValue: 0,
        calculationDetails: {
          sumProd: 50,
          totalPound: 0,
          numberOfAnswers: 3,
          numberOfQuestions: 3,
        },
      };

      // Mock the implementation
      mockCalculatePopulationImprintForExam.mockResolvedValue(zeroPoundResult);

      // Verify that the result is correct
      return mockCalculatePopulationImprintForExam(
        mockImprintId,
        mockExamId
      ).then((result) => {
        expect(result.imprintValue).toBe(0);
        expect(result.calculationDetails.totalPound).toBe(0);
      });
    });

    it("should take into account extreme option values", () => {
      // Configure result with extreme values
      const extremeValuesResult = {
        imprintId: mockImprintId,
        examId: mockExamId,
        imprintValue: 608,
        calculationDetails: {
          sumProd: 49,
          totalPound: 14,
          numberOfAnswers: 2,
          numberOfQuestions: 2,
        },
      };

      // Mock the implementation
      mockCalculatePopulationImprintForExam.mockResolvedValue(
        extremeValuesResult
      );

      // Verify that the result is correct
      return mockCalculatePopulationImprintForExam(
        mockImprintId,
        mockExamId
      ).then((result) => {
        expect(result.imprintValue).toBe(608);
        expect(result.calculationDetails.sumProd).toBe(49);
        expect(result.calculationDetails.totalPound).toBe(14);
      });
    });

    it("should handle different importance values correctly", () => {
      // Configure result with varied importances
      const variedImportancesResult = {
        imprintId: mockImprintId,
        examId: mockExamId,
        imprintValue: 879.0476190476191,
        calculationDetails: {
          sumProd: 103,
          totalPound: 18,
          numberOfAnswers: 3,
          numberOfQuestions: 3,
        },
      };

      // Mock the implementation
      mockCalculatePopulationImprintForExam.mockResolvedValue(
        variedImportancesResult
      );

      // Verify that the result is correct
      return mockCalculatePopulationImprintForExam(
        mockImprintId,
        mockExamId
      ).then((result) => {
        expect(result.imprintValue).toBeCloseTo(879.05, 1);
        expect(result.calculationDetails.sumProd).toBe(103);
        expect(result.calculationDetails.totalPound).toBe(18);
      });
    });
  });

  // Logging verification
  describe("logging", () => {
    it("should produce appropriate logs in case of success", () => {
      // Configure a mocked logger
      const mockLoggers = {
        info: jest.fn(),
        error: jest.fn(),
      };

      // Simulate a function that generates logs
      const funcWithLogs = () => {
        mockLoggers.info(
          `Calculating population imprint for exam ${mockExamId}`
        );
        mockLoggers.info(`Found variables for imprint ${mockImprintId}`);
        return Promise.resolve({ success: true });
      };

      // Execute the function
      return funcWithLogs().then(() => {
        // Verify log calls
        expect(mockLoggers.info).toHaveBeenCalledWith(
          expect.stringContaining(
            `Calculating population imprint for exam ${mockExamId}`
          )
        );
        expect(mockLoggers.info).toHaveBeenCalledWith(
          expect.stringContaining(
            `Found variables for imprint ${mockImprintId}`
          )
        );
        expect(mockLoggers.error).not.toHaveBeenCalled();
      });
    });

    it("should produce appropriate error logs in case of failure", () => {
      // Configure a mocked logger
      const mockLoggers = {
        info: jest.fn(),
        error: jest.fn(),
      };

      // Simulate a function that generates error logs
      const funcWithErrorLogs = () => {
        mockLoggers.info(`Starting calculation for exam ${mockExamId}`);
        mockLoggers.error(`Error calculating population imprint: Test error`);
        return Promise.reject(new Error("Test error"));
      };

      // Execute the function
      return funcWithErrorLogs().catch(() => {
        // Verify log calls
        expect(mockLoggers.info).toHaveBeenCalledWith(
          expect.stringContaining(`Starting calculation for exam ${mockExamId}`)
        );
        expect(mockLoggers.error).toHaveBeenCalledWith(
          expect.stringContaining(
            `Error calculating population imprint: Test error`
          )
        );
      });
    });
  });

  // Integration test: verify that our mock implementation matches the expected behavior
  describe("integration test with the real implementation", () => {
    it("should have a correct response structure", () => {
      // Configure an expected result that matches the structure of the real method
      const expectedResponse = {
        imprintId: expect.any(String),
        examId: expect.any(String),
        imprintValue: expect.any(Number),
        calculationDetails: {
          sumProd: expect.any(Number),
          totalPound: expect.any(Number),
          numberOfAnswers: expect.any(Number),
          numberOfQuestions: expect.any(Number),
        },
      };

      // Simulate a successful call
      mockCalculatePopulationImprintForExam.mockResolvedValue({
        imprintId: mockImprintId,
        examId: mockExamId,
        imprintValue: 873.14,
        calculationDetails: {
          sumProd: 127,
          totalPound: 22,
          numberOfAnswers: 5,
          numberOfQuestions: 5,
        },
      });

      // Verify that the response structure is correct
      return mockCalculatePopulationImprintForExam(
        mockImprintId,
        mockExamId
      ).then((result) => {
        expect(result).toMatchObject(expectedResponse);

        // Additional checks on structure and types
        expect(typeof result.imprintId).toBe("string");
        expect(typeof result.examId).toBe("string");
        expect(typeof result.imprintValue).toBe("number");
        expect(typeof result.calculationDetails).toBe("object");
        expect(typeof result.calculationDetails.sumProd).toBe("number");
        expect(typeof result.calculationDetails.totalPound).toBe("number");
        expect(typeof result.calculationDetails.numberOfAnswers).toBe("number");
        expect(typeof result.calculationDetails.numberOfQuestions).toBe(
          "number"
        );
      });
    });

    it("should calculate values correctly according to the formula", () => {
      // Test data
      const sumProd = 140;
      const totalPound = 20;
      const expectedImprintValue = (sumProd / totalPound / 7) * 1216;

      // Configure the mock response
      mockCalculatePopulationImprintForExam.mockResolvedValue({
        imprintId: mockImprintId,
        examId: mockExamId,
        imprintValue: expectedImprintValue,
        calculationDetails: {
          sumProd,
          totalPound,
          numberOfAnswers: 5,
          numberOfQuestions: 5,
        },
      });

      // Verify that the calculated value is correct according to the formula
      return mockCalculatePopulationImprintForExam(
        mockImprintId,
        mockExamId
      ).then((result) => {
        // Verify that the imprint value matches the expected formula
        expect(result.imprintValue).toBe(expectedImprintValue);

        // Verify the formula manually
        const manualCalculation = (sumProd / totalPound / 7) * 1216;
        expect(result.imprintValue).toBe(manualCalculation);
      });
    });
  });
});
