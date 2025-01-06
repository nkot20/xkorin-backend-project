const CustomError = require('../exceptions/CustomError');
const imprintService = require('../services/ImprintService');

class ImprintController {
  async getListImprint(req, res, next) {
    try {
      const imprints = await imprintService.getListImprint();
      
      if (!imprints || imprints.length === 0) {
        return res.status(404).json({ message: 'Aucun imprint trouvé.' });
      }

      return res.status(200).json(imprints);
    } catch (error) {
      next(error);
    }
  }

  async getVariableQuestions(req, res) {
    const isoCode = req.lang;
    const { profilId,imprintId} = req.params;
    try {
       
        const response = await imprintService.getVariablesForImprints(isoCode, profilId,imprintId);
        
        // Send the response to the client
        return res.status(200).send(response);
    } catch (error) {
      logger.error("Error when getting subcategories:", error.message, { timestamp: new Date() });

      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.messages[isoCode] || error.messages.en,
        });
      } else {
        res.status(500).json({
          message: error.message || 'An error occurred while fetching the variable questions.',
        });
      }
    }
  }

  async getRemainingVariables(req, res, next) {
    try {
      const { profilId, subcategoryId, isoCode, examId } = req.params;
      const remainingVariables = await imprintService.getRemainingVariables(subcategoryId, isoCode, profilId, examId);
      return res.status(200).json(remainingVariables);
    } catch (error) {
      next(error);
    }
  }

  async checkExamComplete(req, res, next) {
    try {
      const { subcategoryId, examId } = req.params;
      const isComplete = await imprintService.isExamComplete(subcategoryId, examId);
      return res.status(200).json({ isComplete });
    } catch (error) {
      console.error('Error checking if exam is complete:', error);
      return res.status(500).json({ error: 'An error occurred while checking if the exam is complete.' });
    }
  }

  async calculateImprintScore(req, res, next) {
    try {
      const { id } = req.params;
      // If your repository needs examId as well, you can pass it: 
      // const { examId } = req.query; or something similar
      const score = await imprintService.calculateImprintScore(id);
      return res.status(200).json({ score });
    } catch (error) {
      next(error);
    }
  }

  async getDashboardData(req, res, next) {
    try {
      const { examId } = req.params;
      const dashboardData = await imprintService.buildDashboardData(examId);
      return res.status(200).json(dashboardData);
    } catch (error) {
      next(error);
    }
  }

  async getCertificateAndDashboard(req, res, next) {
    try {
      const { examId } = req.params;
      const files = await imprintService.getCertificateAndDashboard(examId);
      return res.status(200).json(files);
    } catch (error) {
      next(error);
    }
  }

  async getConfidenceIndex(req, res, next) {
    try {
      const { examId } = req.params;
      const score = await imprintService.getConfidenceIndex(examId);
      return res.status(200).json({ score });
    } catch (error) {
      next(error);
    }
  }

  async getImprintStatistics(req, res, next) {
    try {
      const statistics = await imprintService.getImprintStatistics();
      return res.status(200).json(statistics);
    } catch (error) {
      next(error);
    }
  }

  async getImprintsValues(req, res, next) {
    try {
      const { examId } = req.params;
      const values = await imprintService.getImprintsValues(examId);
      return res.status(200).json(values);
    } catch (error) {
      next(error);
    }
  }

  async getEvolutionForInstitution(req, res, next) {
    try {
      const { institutionId, personId } = req.params;
      const data = await imprintService.getEvolutionForInstitution(institutionId, personId);
      return res.status(200).json(data);
    } catch (error) {
      next(error);
    }
  }

  async getEvolutionForPerson(req, res, next) {
    try {
      const { personId } = req.params;
      const data = await imprintService.getEvolutionForPerson(personId);
      return res.status(200).json(data);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ImprintController();
