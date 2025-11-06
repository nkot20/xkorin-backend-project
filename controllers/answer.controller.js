const CustomError = require("../exceptions/CustomError");
const AnswerService = require("../services/AnswerService");

class AnswersController {
  async Create(req, res) {
    try {
      const response = await AnswerService.create(req.body);
      res.status(201).json(response);
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(),
        });
      }
      return res.status(500).json({ message: "An unexpected error occurred." });
    }
  }

  async CreateSingleAnswer(req, res) {
    try {
      const isoCode = req.lang;
      const response = await AnswerService.createSingleAnswer(
        req.body,
        isoCode
      );
      res.status(201).json(response);
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(),
        });
      }
      return res.status(500).json({ message: "An unexpected error occurred." });
    }
  }

  async DebugExamCompletion(req, res) {
    try {
      const { examId } = req.params;
      const isoCode = req.lang || "fr";
      const response = await AnswerService.debugExamCompletion(examId, isoCode);
      res.status(200).json(response);
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(),
        });
      }
      return res.status(500).json({ message: "An unexpected error occurred." });
    }
  }
}

module.exports = new AnswersController();
