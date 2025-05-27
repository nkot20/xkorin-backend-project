require("dotenv").config();
const institutionRepository = require("../repositories/InstitutionRepository");
const programRepository = require("../repositories/ProgramRepository");
const INSTITUTIONNAME = require("../config/institution");
const Program = require("../models/Program");
const Institution = require("../models/Institution");
const programImprintService = require("../services/ProgramImprintService");
const { ObjectId } = require("mongodb");
const logger = require("../logger");
const InstitutionNotFoundError = require("../exceptions/Institution/InstitutionNotFoundError");
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const ProgramUpdateFailedError = require("../exceptions/programs/ProgramUpdateFailedError");
const ProgramDeleteFailedError = require("../exceptions/programs/ProgramDeleteFailedError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const ProgramAlreadyExistsError = require("../exceptions/programs/ProgramAlreadyExistsError");
const { ProgramStatus } = require("../utils/enum");
const UsagerRepository = require("../repositories/UsagerRepository");
const NoOpenProgramsFoundError = require("../exceptions/programs/NoOpenProgramsFoundError");
const OpenProgramsFetchFailedError = require("../exceptions/programs/OpenProgramsFetchFailedError");
const CriteriaEligibility = require("../models/CriteriaEligibility");
const CriteriaAssessment = require("../models/CriteriaAssessment");
const PhaseProgram = require("../models/PhaseProgram");
const Imprint = require("../models/Imprint");
const InvalidIdError = require("../exceptions/InvalidIdError");
const mongoose = require("mongoose");

class ProgramService {
  async create(payload) {
    try {
      const institution = await institutionRepository.findById(
        payload.institutionId
      );
      if (!institution) {
        throw new InstitutionNotFoundError();
      }

      const program = await programRepository.findOneByName(payload.name);
      if (program) {
        throw new ProgramAlreadyExistsError();
      }

      if (payload.targetInstitutionId === "Nothing") {
        const defaultInstitution = await institutionRepository.findByName(
          INSTITUTIONNAME.NAME
        );
        payload.targetInstitutionId = defaultInstitution._id;
      }

      payload.status = ProgramStatus.CLOSED;

      const newProgram = await programRepository.save(payload);

      if (payload.imprintIds && Array.isArray(payload.imprintIds)) {
        await Promise.all(
          payload.imprintIds.map(async (imprintId) => {
            return await programImprintService.create({
              imprintId,
              programId: newProgram._id,
            });
          })
        );
      }

      return newProgram;
    } catch (error) {
      logger.error(`Error creating program: ${error.message}`, error);
      const knownErrors = [
        ProgramNotFoundError,
        InstitutionNotFoundError,
        ProgramAlreadyExistsError,
      ];

      if (knownErrors.some((err) => error instanceof err)) {
        throw error;
      }
      throw error; // Rethrow other errors
    }
  }

  async update(id, payload) {
    try {
      const updatedProgram = await programRepository.updateOne(id, payload);
      if (!updatedProgram) {
        throw new ProgramNotFoundError();
      }
      return updatedProgram;
    } catch (error) {
      logger.error("Error updating program:", error);
      throw new ProgramUpdateFailedError();
    }
  }

  async getAll() {
    try {
      return await programRepository.find();
    } catch (error) {
      throw error;
    }
  }

  async getByName(name) {
    try {
      return await programRepository.findOneByName(name);
    } catch (error) {
      throw error;
    }
  }

  async getById(id) {
    try {
      const program = await programRepository.findById(id);
      if (!program) {
        throw new ProgramNotFoundError();
      }
      return program;
    } catch (error) {
      logger.error("Error fetching program by ID:", error);
      throw new GeneralInternalServerError();
    }
  }

  async getByIds(programIds) {
    // Fetch all programs where _id is in the list of programIds
    return Program.find({ _id: { $in: programIds } });
  }

  async listProgramsByInstitutionWithoutPagination(institutionId) {
    try {
      return await programRepository.findByInstitutionWithoutPagination(
        institutionId
      );
    } catch (error) {
      throw new GeneralInternalServerError();
    }
  }

  async listProgramsByInstitution(institutionId, options) {
    try {
      const searchRegex = new RegExp(options.search, "i");

      // Calculate the number of documents to skip for pagination
      const skip = (options.page - 1) * options.limit;

      // Search for programs by institutionId and name with pagination and sorting
      const programs = await Program.find({
        institutionId: new ObjectId(institutionId),
        $or: [
          { name: { $regex: searchRegex } },
          { targetName: { $regex: searchRegex } },
        ],
      })
        .select(
          "code name archived createdAt updatedAt targetInstitutionId numberOfParticipants amount"
        )
        .sort({ [options.sortBy]: options.sortDirection }) // Sort based on options
        .skip(skip) // Skip documents for pagination
        .limit(options.limit); // Limit the results

      // If programs are found, fetch target institution information
      const institutionIds = programs
        .map((program) => program.targetInstitutionId)
        .filter((id) => id);

      // Find the corresponding institutions
      const institutions = await Institution.find({
        _id: { $in: institutionIds },
      }).select("name _id");

      // Associate institution data with programs
      const programsWithInstitutionData = programs.map((program) => {
        const targetInstitution = institutions.find((inst) =>
          inst._id.equals(program.targetInstitutionId)
        );
        return {
          ...program._doc,
          targetInstitution: targetInstitution
            ? { _id: targetInstitution._id, name: targetInstitution.name }
            : null,
        };
      });

      // Calculate the total number of programs for pagination
      const totalPrograms = await Program.countDocuments({
        institutionId: new ObjectId(institutionId),
        $or: [
          { name: { $regex: searchRegex } },
          { targetName: { $regex: searchRegex } },
        ],
      });

      // Calculate the total number of pages
      const totalPages = Math.ceil(totalPrograms / options.limit);

      // Determine if there is a next or previous page
      const hasNextPage = options.page < totalPages;
      const hasPrevPage = options.page > 1;

      // Determine the next and previous pages
      const nextPage = hasNextPage ? options.page + 1 : null;
      const prevPage = hasPrevPage ? options.page - 1 : null;

      // Return the results with pagination
      return {
        programs: programsWithInstitutionData,
        pagination: {
          hasNextPage,
          hasPrevPage,
          limit: options.limit,
          nextPage,
          page: options.page, // Current page
          pagingCounter: skip + 1, // Pagination counter
          prevPage,
          totalDocs: totalPrograms, // Total number of documents
          totalPages,
        },
      };
    } catch (error) {
      logger.error("Error listing programs:", error);
      throw new GeneralInternalServerError();
    }
  }

  async listProgramsByInstitutionWithPagination(institutionId, options) {
    try {
      const result = await programRepository.findByInstitutionWithPagination(
        institutionId,
        options
      );

      // If we need to enrich the results with information on the target institutions
      if (result.programs && result.programs.length > 0) {
        const targetInstitutionIds = result.programs
          .map((program) => program.targetInstitutionId)
          .filter((id) => id);

        if (targetInstitutionIds.length > 0) {
          const institutions = await Institution.find({
            _id: { $in: targetInstitutionIds },
          }).select("name _id");

          // Associate institution data to programs
          result.programs = result.programs.map((program) => {
            const targetInstitution = institutions.find((inst) =>
              inst._id.equals(program.targetInstitutionId)
            );

            return {
              ...program,
              targetInstitution: targetInstitution
                ? { _id: targetInstitution._id, name: targetInstitution.name }
                : null,
            };
          });
        }
      }

      return result;
    } catch (error) {
      logger.error("Error listing programs with pagination:", error);
      throw new GeneralInternalServerError();
    }
  }

  async getDetailsByCode(codeId) {
    try {
      return await programRepository.findByCode(codeId);
    } catch (error) {
      throw new GeneralInternalServerError();
    }
  }

  async getDetails(programId, options) {
    try {
      return await programRepository.get;
    } catch (error) {
      throw error;
    }
  }

  async archivedProgram(id) {
    try {
      return await programRepository.archiveProgram(id);
    } catch (error) {
      throw error;
    }
  }

  async delete(id) {
    try {
      const result = await programRepository.deleteOne(id);
      if (!result) {
        throw new ProgramNotFoundError();
      }
      return result;
    } catch (error) {
      logger.error("Error deleting program:", error);
      throw new ProgramDeleteFailedError();
    }
  }

  async getProgramsAffiliatedByUsagerId(usagerId) {
    try {
      // 1. Check if the user (usager) exists
      const usager = await UsagerRepository.getUsagerById(usagerId);
      if (!usager) {
        throw new UsagerNotFoundError();
      }

      // 2. Retrieve all distinct program IDs from exams linked to the user
      const programIds =
        await programRepository.findDistinctProgramIdsByUsagerId(usagerId);
      if (!programIds.length) {
        // Return an empty object if no programs are found
        return {};
      }

      // 3. Fetch the list of programs corresponding to the retrieved IDs
      const programs = await this.getByIds(programIds);

      // 4. Organize programs by status
      const groupedPrograms = programs.reduce((acc, program) => {
        const status = program.status || "UNKNOWN"; // Default status if missing
        if (!acc[status]) {
          acc[status] = [];
        }
        acc[status].push(program);
        return acc;
      }, {});

      return groupedPrograms;
    } catch (error) {
      logger.error(
        `Error in getProgramsAffiliatedByUsagerId: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Adds a user to a program
   * @param {string} programId - Program ID
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} Updated program
   */
  async addUsagerToProgram(programId, usagerId) {
    try {
      logger.info(`Adding usager ${usagerId} to program ${programId}`);

      // Check if program exists
      const program = await this.getById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Add user if not already present
      if (!program.usagers) {
        program.usagers = [];
      }

      // Check if user is already associated with the program
      if (program.usagers.includes(usagerId)) {
        return program; // User is already associated with the program
      }

      // Add the user
      program.usagers.push(usagerId);
      await program.save();

      logger.info(`Usager ${usagerId} added to program ${programId}`);
      return program;
    } catch (error) {
      logger.error(`Error adding usager to program: ${error.message}`);
      throw error;
    }
  }

  /**
   * Removes a user from a program
   * @param {string} programId - Program ID
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} Updated program
   */
  async removeUsagerFromProgram(programId, usagerId) {
    try {
      logger.info(`Removing usager ${usagerId} from program ${programId}`);

      // Check if program exists
      const program = await this.getById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Check if program has users
      if (!program.usagers || program.usagers.length === 0) {
        return program; // No users to remove
      }

      // Remove the user
      program.usagers = program.usagers.filter(
        (id) => id.toString() !== usagerId.toString()
      );
      await program.save();

      logger.info(`Usager ${usagerId} removed from program ${programId}`);
      return program;
    } catch (error) {
      logger.error(`Error removing usager from program: ${error.message}`);
      throw error;
    }
  }

  /**
   * Retrieves all programs with their associated users
   * @param {Object} query - Search filter
   * @returns {Promise<Array>} List of programs with their users
   */
  async getProgramsWithUsagers(query = {}) {
    try {
      const programs = await Program.find(query).populate("usagers");
      return programs;
    } catch (error) {
      logger.error(`Error getting programs with usagers: ${error.message}`);
      throw error;
    }
  }

  /**
   * Updates the evaluation counter for a specific participant in a program
   * @param {string} programId - Program ID
   * @param {string} participantId - Participant ID
   * @param {number} increment - Increment value (default 1)
   * @returns {Promise<Object>} Updated program
   */
  async incrementParticipantEvaluationCount(
    programId,
    participantId,
    increment = 1
  ) {
    try {
      const program = await this.getById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Initialize Map if it doesn't exist
      if (!program.participantEvaluations) {
        program.participantEvaluations = new Map();
      }

      // Get current counter or initialize to 0
      const currentCount =
        program.participantEvaluations.get(participantId.toString()) || 0;

      // Update the counter
      program.participantEvaluations.set(
        participantId.toString(),
        currentCount + increment
      );

      // Also update the general evaluation counter
      program.evaluationCount = (program.evaluationCount || 0) + increment;

      await program.save();

      logger.info(
        `Incremented evaluation count for participant ${participantId} in program ${programId}`
      );
      return program;
    } catch (error) {
      logger.error(
        `Error incrementing participant evaluation count: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Increments the general evaluation counter of a program
   * @param {string} programId - Program ID
   * @param {number} increment - Increment value (default 1)
   * @returns {Promise<Object>} Updated program
   */
  async incrementEvaluationCount(programId, increment = 1) {
    try {
      const program = await this.getById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Update the general evaluation counter
      program.evaluationCount = (program.evaluationCount || 0) + increment;

      await program.save();

      logger.info(
        `Incremented general evaluation count for program ${programId}`
      );
      return program;
    } catch (error) {
      logger.error(
        `Error incrementing general evaluation count: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Get all open programs with specific information
   * @returns {Promise<Array>} List of open programs with specific details
   */
  async getOpenPrograms() {
    try {
      const programs = await programRepository.findByStatus(ProgramStatus.OPEN);

      if (!programs || programs.length === 0) {
        throw new NoOpenProgramsFoundError();
      }

      // Format the programs to include only required information
      const formattedPrograms = programs.map((program) => ({
        id: program._id,
        name: program.name,
        status: program.status,
        acronym: program.acronym || "",
        description: program.description || "",
        numberOfParticipants: program.numberOfParticipants,
        amount: program.amount,
        endDate: program.endDate,
        logoProgram: program.logoProgram,
        specificObjectives: program.specificObjectives || "",
        projectManagerName: program.projectManagerName || "",
        coordinatorName: program.coordinatorName || "",
        generalObjectives: program.generalObjectives || "",
      }));

      return formattedPrograms;
    } catch (error) {
      logger.error(`Error getting open programs: ${error.message}`);
      if (error instanceof NoOpenProgramsFoundError) {
        throw error;
      }
      throw new OpenProgramsFetchFailedError();
    }
  }

  /**
   * Get complete program details by ID with all related data
   * @param {string} programId - Program ID
   * @returns {Object} Complete program details with eligibility criteria, assessment criteria, and phases
   */
  async getProgramCompleteDetails(programId) {
    try {
      // Get base program data
      const program = await programRepository.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Vérifier que toutes les informations demandées sont accessibles
      const programData = {
        ...program.toObject(),
        // S'assurer que ces champs sont bien présents, même s'ils sont null ou vides
        logoProgram: program.logoProgram || "",
        specificObjectives: program.specificObjectives || "",
        projectManagerName: program.projectManagerName || "",
        coordinatorName: program.coordinatorName || "",
      };

      // Get eligibility criteria
      const eligibilityCriteria = await CriteriaEligibility.find({
        programId: programId,
      }).populate("standardFieldId");

      // Get assessment criteria
      const assessmentCriteria = await CriteriaAssessment.find({
        programId: programId,
      }).populate("optionId");

      // Get program phases with steps
      const phasePrograms = await PhaseProgram.find({
        programId: programId,
      })
        .populate({
          path: "phaseId",
          model: "Phase",
        })
        .populate({
          path: "steps.stepId",
          model: "Step",
        })
        .sort({ startDate: 1 });

      // Get imprints data
      let imprints = [];
      if (program.imprintIds && program.imprintIds.length > 0) {
        imprints = await Imprint.find({
          _id: { $in: program.imprintIds },
        });
      }

      // Get institution data
      const institution = await Institution.findById(program.institutionId);

      // Format phases for frontend display with current status
      const formattedPhases = phasePrograms.map((phaseProgram) => {
        // Determine phase status (Current, Locked, Completed)
        let status = "Locked";
        const now = new Date();

        if (now >= phaseProgram.startDate && now <= phaseProgram.endDate) {
          status = "Current";
        } else if (now > phaseProgram.endDate) {
          status = "Completed";
        }

        // Format steps with status
        const formattedSteps = phaseProgram.steps.map((step) => {
          let stepStatus = "Locked";

          if (now >= step.startDate && now <= step.endDate) {
            stepStatus = "No Start"; // Default when in timeframe but not started
            // Logic for determining if in progress or completed would be added here
            // based on application data or other factors
          } else if (now > step.endDate) {
            stepStatus = "Completed";
          }

          return {
            ...step.toObject(),
            status: stepStatus,
          };
        });

        return {
          ...phaseProgram.toObject(),
          status,
          steps: formattedSteps,
        };
      });

      return {
        program: programData,
        eligibilityCriteria,
        assessmentCriteria,
        phases: formattedPhases,
        imprints,
        institution: institution || null,
        targetInstitution: program.targetInstitutionId
          ? await Institution.findById(program.targetInstitutionId)
          : null,
      };
    } catch (error) {
      logger.error(
        `Error fetching complete program details: ${error.message}`,
        error
      );
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Get detailed information about a specific candidature (application)
   * @param {string} programProjectId - The ID of the program-project relationship
   * @returns {Object} Detailed information about the candidature
   */
  async getCandidatureDetail(programProjectId) {
    try {
      // Get candidature details from repository
      const candidatureDetail = await programRepository.getCandidatureDetail(
        programProjectId
      );

      // Get program details, but only select what we need
      const programDetails = await this.getProgramDetailsForCandidature(
        candidatureDetail.program._id
      );

      // Combine the information without duplicate phases
      return {
        ...candidatureDetail,
        programDetail: programDetails,
      };
    } catch (error) {
      logger.error(`Error getting candidature details: ${error.message}`);
      throw error; // Propagate the error to be handled by the controller
    }
  }

  /**
   * Get program details specifically for a candidature, excluding phases
   * @param {string} programId - Program ID
   * @returns {Object} Program details without phases
   */
  async getProgramDetailsForCandidature(programId) {
    try {
      // Get base program data
      const program = await programRepository.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Format the program data
      const programData = {
        ...program.toObject(),
        logoProgram: program.logoProgram || "",
        specificObjectives: program.specificObjectives || "",
        projectManagerName: program.projectManagerName || "",
        coordinatorName: program.coordinatorName || "",
      };

      // Get eligibility criteria
      const eligibilityCriteria = await CriteriaEligibility.find({
        programId: programId,
      }).populate("standardFieldId");

      // Get assessment criteria
      const assessmentCriteria = await CriteriaAssessment.find({
        programId: programId,
      }).populate("optionId");

      // Get imprints data
      let imprints = [];
      if (program.imprintIds && program.imprintIds.length > 0) {
        imprints = await Imprint.find({
          _id: { $in: program.imprintIds },
        });
      }

      // Get institution data
      const institution = await Institution.findById(program.institutionId);

      // Return program details WITHOUT phases
      return {
        program: programData,
        eligibilityCriteria,
        assessmentCriteria,
        phases: [], // Explicitly set to empty array
        imprints,
        institution: institution || null,
        targetInstitution: program.targetInstitutionId
          ? await Institution.findById(program.targetInstitutionId)
          : null,
      };
    } catch (error) {
      logger.error(
        `Error fetching program details for candidature: ${error.message}`,
        error
      );
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Get candidatures of a user for a program
   * @param {string} programId - Program ID
   * @param {string} usagerId - User ID
   * @returns {Array} List of candidatures with detailed information
   */
  async getUserCandidatures(programId, usagerId) {
    return await programRepository.getUserCandidatures(programId, usagerId);
  }

  /**
   * Get all candidatures of a user across all programs
   * @param {string} usagerId - User ID
   * @returns {Array} List of all candidatures with detailed information
   */
  async getAllUserCandidatures(usagerId) {
    try {
      return await programRepository.getAllUserCandidatures(usagerId);
    } catch (error) {
      logger.error(`Error getting user candidatures: ${error.message}`);
      throw error; // Propagate the error to be handled by the controller
    }
  }

  /**
   * Count active programs for an institution
   * @param {string} institutionId - Institution ID
   * @returns {Promise<number>} Count of active programs
   */
  async getActivePrograms(institutionId) {
    try {
      // Validation of ID
      if (!mongoose.Types.ObjectId.isValid(institutionId)) {
        logger.error(`Invalid institution ID: ${institutionId}`);
        throw new InvalidIdError();
      }

      logger.info(`Counting active programs for institution: ${institutionId}`);

      // Count programs with status OPEN
      const activeCount = await Program.countDocuments({
        institutionId,
        status: ProgramStatus.OPEN,
      });

      logger.info(
        `Found ${activeCount} active programs for institution: ${institutionId}`
      );

      return activeCount;
    } catch (error) {
      logger.error(`Error counting active programs: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Get important variables for a program and user (OPTIMIZED VERSION)
   * @param {string} programId - Program ID
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} Important variables grouped by imprint and dimension
   */
  async getImportantVariables(programId, usagerId) {
    try {
      logger.info(
        `Getting important variables for program: ${programId}, user: ${usagerId}`
      );

      // Get the program and verify it exists
      const program = await this.getById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // 1. Get all program-project relationships for this program in one query
      const ProgramProject = require("../models/ProgramProject");
      const programProjects = await ProgramProject.find({ programId })
        .select("projectId")
        .lean();

      if (!programProjects || programProjects.length === 0) {
        return {
          program: { id: program._id, name: program.name },
          imprints: [],
        };
      }

      const projectIds = programProjects.map((pp) => pp.projectId);

      // 2. Get all exams for these projects and this user in one query
      const Exam = require("../models/Exam");
      const exams = await Exam.find({
        projectId: { $in: projectIds },
        usagerId: usagerId,
      })
        .select("_id")
        .lean();

      if (!exams || exams.length === 0) {
        return {
          program: { id: program._id, name: program.name },
          imprints: [],
        };
      }

      const examIds = exams.map((exam) => exam._id);

      // 3. Get answers with their basic information
      const Answer = require("../models/Answer");
      const answers = await Answer.find({ examId: { $in: examIds } })
        .select("optionId questionId")
        .lean();

      // 4. Get all unique questionIds and optionIds
      const questionIds = [...new Set(answers.map((a) => a.questionId))];
      const optionIds = [
        ...new Set(answers.map((a) => a.optionId).filter((id) => id)),
      ];

      // 5. Get all questions in a separate query
      const Question = require("../models/Question");
      const questions = await Question.find({
        _id: { $in: questionIds },
      })
        .select("variableId")
        .lean();

      // Create a map of questions for easy lookup
      const questionsMap = questions.reduce((map, question) => {
        map[question._id.toString()] = question;
        return map;
      }, {});

      // 6. Get all variables for these questions
      const variableIds = questions.map((q) => q.variableId).filter((id) => id);
      const Variable = require("../models/Variable");
      const variables = await Variable.find({
        _id: { $in: variableIds },
        children: { $size: 0 }, // Only leaf variables
      })
        .select("name parent children imprintId")
        .lean();

      // Create a map of variables
      const variablesMap = variables.reduce((map, variable) => {
        map[variable._id.toString()] = variable;
        return map;
      }, {});

      // 7. Get all imprints for these variables
      const imprintIds = variables.map((v) => v.imprintId).filter((id) => id);
      const Imprint = require("../models/Imprint");
      const imprintDocuments = await Imprint.find({
        _id: { $in: imprintIds },
      })
        .select("name")
        .lean();

      // Create a map of imprints
      const imprintsMap = imprintDocuments.reduce((map, imprint) => {
        map[imprint._id.toString()] = imprint;
        return map;
      }, {});

      // 8. Get all options in a separate query
      const Option = require("../models/Option");
      const options = await Option.find({
        _id: { $in: optionIds },
        value: { $gte: 5 },
        isItImportant: true,
      }).lean();

      // Create a map of options
      const optionsMap = options.reduce((map, option) => {
        map[option._id.toString()] = option;
        return map;
      }, {});

      // 9. Combine all the data
      const validAnswers = answers
        .filter((answer) => {
          const question = questionsMap[answer.questionId.toString()];
          if (!question) return false;

          const variable = question.variableId
            ? variablesMap[question.variableId.toString()]
            : null;
          if (!variable || !variable.imprintId) return false;

          const option = answer.optionId
            ? optionsMap[answer.optionId.toString()]
            : null;
          if (!option) return false;

          return true;
        })
        .map((answer) => {
          const question = questionsMap[answer.questionId.toString()];
          const variable = variablesMap[question.variableId.toString()];
          const imprint = imprintsMap[variable.imprintId.toString()];
          const option = optionsMap[answer.optionId.toString()];

          return {
            variable,
            imprint,
            option,
          };
        });

      if (validAnswers.length === 0) {
        return {
          program: { id: program._id, name: program.name },
          imprints: [],
        };
      }

      // 10. Get all parent variables (dimensions) in one batch query
      const parentIds = [
        ...new Set(
          validAnswers
            .map((answer) => answer.variable.parent)
            .filter((id) => id)
        ),
      ];

      const parentVariables = {};
      if (parentIds.length > 0) {
        const parents = await Variable.find({
          _id: { $in: parentIds },
          parent: null, // Only root parents (dimensions)
        })
          .select("_id name")
          .lean();

        parents.forEach((parent) => {
          parentVariables[parent._id.toString()] = parent;
        });
      }

      // 11. Group results efficiently
      const result = {};

      validAnswers.forEach((answer) => {
        const variable = answer.variable;
        const imprint = answer.imprint;
        const option = answer.option;

        const imprintId = imprint._id.toString();

        // Initialize imprint if not exists
        if (!result[imprintId]) {
          result[imprintId] = {
            imprint: {
              id: imprint._id,
              name: imprint.name || "Unknown Imprint",
            },
            dimensions: {},
          };
        }

        // Determine dimension (use parent if exists, otherwise the variable itself)
        let dimensionVariable = variable;
        if (variable.parent && parentVariables[variable.parent.toString()]) {
          dimensionVariable = parentVariables[variable.parent.toString()];
        }

        const dimensionId = dimensionVariable._id.toString();

        // Initialize dimension if not exists
        if (!result[imprintId].dimensions[dimensionId]) {
          result[imprintId].dimensions[dimensionId] = {
            dimension: {
              id: dimensionVariable._id,
              name: dimensionVariable.name || "Unknown Dimension",
            },
            importantVariables: [],
          };
        }

        // Check if variable already exists to avoid duplicates
        const existingVariable = result[imprintId].dimensions[
          dimensionId
        ].importantVariables.find(
          (v) => v.id.toString() === variable._id.toString()
        );

        if (!existingVariable) {
          result[imprintId].dimensions[dimensionId].importantVariables.push({
            id: variable._id,
            name: variable.name || "Unknown Variable",
            value: option.value,
            isItImportant: option.isItImportant,
          });
        }
      });

      // 12. Convert to array format
      const imprints = Object.values(result).map((imprintData) => ({
        ...imprintData,
        dimensions: Object.values(imprintData.dimensions),
      }));

      return {
        program: {
          id: program._id,
          name: program.name,
        },
        imprints,
      };
    } catch (error) {
      logger.error(`Error getting important variables: ${error.message}`);
      throw error;
    }
  }
}

module.exports = new ProgramService();
