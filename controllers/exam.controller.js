const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const logger = require("../logger");
const imprintRepository = require("../repositories/ImprintRepository");
const ExamService = require("../services/ExamService");

class ExamController {
        async createExam(req, res) {
            try {
                const examData = {
                    usagerId: req.body.usagerId,
                    aim: req.body.aim,
                    amount: req.body.amount,
                    programId: req.body.programId
                };
                const createdExam = await ExamService.createExam(examData);
                res.status(201).json(createdExam);
            } catch (error) {
                logger.error('Error in createExam controller:', error.message);
            if (error instanceof CustomError) {
                res.status(error.status).json({ 
                  code: error.code, 
                  message: error.getMessage(req.lang) 
                });
              } else {
                throw new GeneralInternalServerError()
              }
            }
        }
    
        /**
         * @route GET /:personId
         * @desc Get all exams for a specific person
         * @access Public
         * @param {string} personId - The ID of the person
         */

        async getExamsByUsagerId(req, res) {
            try {
              // Récupérer l'ID de l'usager depuis les paramètres de la route
              const usagerId = req.params.usagerId;
        
              // Appeler le service pour récupérer les exams
              const exams = await ExamService.getExamByUsagerId(usagerId);
              // Construire la réponse en ajoutant l'indice si nécessaire
              const response = [];
              await Promise.all(
                exams.map(async (examObj) => {
                  const indiceAvailable = await imprintRepository.getAvailableExam(examObj.exam._id);
                  response.push({ exam: examObj.exam, indiceAvailable });
                })
              );
        
              res.status(200).json(response);
            } catch (error) {
              logger.error('Error in getExamsByUsagerId controller:', error.message);
              if (error instanceof CustomError) {
                res.status(error.status).json({ 
                  code: error.code, 
                  message: error.getMessage(req.lang) 
                });
              } else {
                throw new GeneralInternalServerError()
              }
            
              res.status(400).json({ message: error.message });
            }
          }
    
        /**
         * @route GET /details/:examId
         * @desc Get details of an exam by ID
         * @access Public
         * @param {string} examId - The ID of the exam
         */
        async getExamDetailsById(req, res) {
            try {
                const examId = req.params.examId;
                const examDetails = await ExamService.getExamById(examId);
                res.status(200).json(examDetails);
            } catch (error) {
                logger.error('Error in getExamDetailsById controller:', error.message);
                if (error instanceof CustomError) {
                    res.status(error.status).json({ 
                      code: error.code, 
                      message: error.getMessage(req.lang) 
                    });
                  } else {
                    throw new GeneralInternalServerError()
                  }
                res.status(404).json({ message: error.message });
            }
        }
    
        /**
         * @route GET /all/exams
         * @desc Get all exams
         * @access Public
         */
        async getAllExams(req, res) {
            try {
                console.log("heoooo")
                const allExams = await ExamService.getAllExams();
                res.status(200).json(allExams);
            } catch (error) {
                logger.error('Error in getAllExams controller:', error.message);
                if (error instanceof CustomError) {
                    res.status(error.status).json({ 
                      code: error.code, 
                      message: error.getMessage(req.lang) 
                    });
                  } else {
                    throw new GeneralInternalServerError()
                  }
                res.status(500).json({ message: 'An error occurred while fetching all exams' });
            }
        }
    
        /**
         * @route GET /all/:institutionId
         * @desc Get all exams related to an institution
         * @access Public
         */
        async getExamsByInstitution(req, res) {
            try {
                const institutionId = req.params.institutionId;
                const exams = await ExamService.getExamByInstitution(institutionId);
                res.status(200).json(exams);
            } catch (error) {
                logger.error('Error in getExamsByInstitution controller:', error.message);
                if (error instanceof CustomError) {
                    res.status(error.status).json({ 
                      code: error.code, 
                      message: error.getMessage(req.lang) 
                    });
                  } else {
                    throw new GeneralInternalServerError()
                  }
                res.status(400).json({ message: error.message });
            }
        }
  }

module.exports = new ExamController();