const CriteriaAssessmentRepository = require("../repositories/CriteriaAssessmentRepository");
const OptionRepository = require("../repositories/OptionRepository");
const ProgramRepository = require("../repositories/ProgramRepository");
const JuryPermissions = require("../middlewares/juryPermissions");
const logger = require("../logger");

// Exception classes
class CriteriaNotFoundError extends Error {
  constructor() {
    super("Criteria assessment not found");
    this.name = "CriteriaNotFoundError";
    this.statusCode = 404;
  }
}

class CriteriaAlreadyExistsError extends Error {
  constructor() {
    super("Criteria assessment already exists for this option and program");
    this.name = "CriteriaAlreadyExistsError";
    this.statusCode = 409;
  }
}

class InvalidOptionError extends Error {
  constructor() {
    super("Invalid option provided");
    this.name = "InvalidOptionError";
    this.statusCode = 400;
  }
}

class ProgramNotFoundError extends Error {
  constructor() {
    super("Program not found");
    this.name = "ProgramNotFoundError";
    this.statusCode = 404;
  }
}

class UnauthorizedError extends Error {
  constructor(message = "Unauthorized access") {
    super(message);
    this.name = "UnauthorizedError";
    this.statusCode = 403;
  }
}

class CriteriaAssessmentService {
  constructor() {
    this.criteriaRepository = new CriteriaAssessmentRepository();
    this.optionRepository = OptionRepository;
    this.programRepository = ProgramRepository;
  }

  /**
   * Verify if user is jury president for the program
   * @param {String} userId - User ID
   * @param {String} programId - Program ID
   * @throws {UnauthorizedError} If user is not jury president
   */
  async verifyJuryPresidentAccess(userId, programId) {
    const isPresident = await JuryPermissions.isJuryPresident(
      userId,
      programId
    );
    if (!isPresident) {
      throw new UnauthorizedError(
        "Only jury president can manage assessment criteria"
      );
    }
  }

  /**
   * Get all criteria assessments for a program
   * @param {String} programId - Program ID
   * @param {String} userId - User ID (for permission check)
   * @param {String} lang - Language code (fr/en)
   * @returns {Promise<Array>} Array of criteria assessments
   */
  async getCriteriaByProgram(programId, userId, lang = "fr") {
    try {
      // Verify program exists
      const program = await this.programRepository.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Get criteria (no permission check needed for reading)
      const criteria = await this.criteriaRepository.findByProgramId(programId);

      // Transform options to display only the language-specific label
      const transformedCriteria = criteria.map((criterion) => {
        const criterionObj = criterion.toObject
          ? criterion.toObject()
          : criterion;

        if (
          criterionObj.optionId &&
          criterionObj.optionId.en &&
          criterionObj.optionId.fr
        ) {
          const optionLabel =
            criterionObj.optionId[lang] || criterionObj.optionId.fr;

          criterionObj.optionId = {
            ...criterionObj.optionId,
            label: optionLabel,
          };

          // Remove en/fr fields to clean up the response
          delete criterionObj.optionId.en;
          delete criterionObj.optionId.fr;
        }

        return criterionObj;
      });

      logger.info(
        `Retrieved ${transformedCriteria.length} criteria for program ${programId} in language ${lang}`
      );
      return {
        criteria: transformedCriteria,
        count: transformedCriteria.length,
        program: {
          id: program._id,
          name: program.name,
          code: program.code,
        },
      };
    } catch (error) {
      logger.error("Error getting criteria by program:", error);
      throw error;
    }
  }

  /**
   * Get criteria assessment by ID
   * @param {String} criteriaId - Criteria assessment ID
   * @param {String} userId - User ID (for permission check)
   * @param {String} lang - Language code (fr/en)
   * @returns {Promise<Object>} Criteria assessment
   */
  async getCriteriaById(criteriaId, userId, lang = "fr") {
    try {
      const criteria = await this.criteriaRepository.findById(criteriaId);
      if (!criteria) {
        throw new CriteriaNotFoundError();
      }

      // Transform option to display only the language-specific label
      const criteriaObj = criteria.toObject ? criteria.toObject() : criteria;

      if (
        criteriaObj.optionId &&
        criteriaObj.optionId.en &&
        criteriaObj.optionId.fr
      ) {
        const optionLabel =
          criteriaObj.optionId[lang] || criteriaObj.optionId.fr;

        criteriaObj.optionId = {
          ...criteriaObj.optionId,
          label: optionLabel,
        };

        // Remove en/fr fields to clean up the response
        delete criteriaObj.optionId.en;
        delete criteriaObj.optionId.fr;
      }

      logger.info(`Retrieved criteria ${criteriaId} in language ${lang}`);
      return criteriaObj;
    } catch (error) {
      logger.error("Error getting criteria by ID:", error);
      throw error;
    }
  }

  /**
   * Create a new criteria assessment (only for jury president)
   * @param {String} programId - Program ID
   * @param {Object} criteriaData - Criteria data
   * @param {String} userId - User ID
   * @returns {Promise<Object>} Created criteria assessment
   */
  async createCriteria(programId, criteriaData, userId) {
    try {
      // Verify user is jury president
      await this.verifyJuryPresidentAccess(userId, programId);

      // Verify program exists
      const program = await this.programRepository.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Verify option exists
      const option = await this.optionRepository.findById(
        criteriaData.optionId
      );
      if (!option) {
        throw new InvalidOptionError();
      }

      // Check if criteria already exists for this program and option
      const existingCriteria =
        await this.criteriaRepository.existsByProgramAndOption(
          programId,
          criteriaData.optionId
        );
      if (existingCriteria) {
        throw new CriteriaAlreadyExistsError();
      }

      // Create criteria
      const newCriteriaData = {
        programId,
        optionId: criteriaData.optionId,
        description: criteriaData.description,
      };

      const createdCriteria = await this.criteriaRepository.create(
        newCriteriaData
      );

      logger.info(
        `Criteria created by jury president ${userId} for program ${programId}`
      );
      return createdCriteria;
    } catch (error) {
      logger.error("Error creating criteria:", error);
      throw error;
    }
  }

  /**
   * Update criteria assessment (only for jury president)
   * @param {String} criteriaId - Criteria assessment ID
   * @param {Object} updateData - Update data
   * @param {String} userId - User ID
   * @returns {Promise<Object>} Updated criteria assessment
   */
  async updateCriteria(criteriaId, updateData, userId) {
    try {
      // Find existing criteria
      const existingCriteria = await this.criteriaRepository.findById(
        criteriaId
      );
      if (!existingCriteria) {
        throw new CriteriaNotFoundError();
      }

      // Verify user is jury president for this program
      await this.verifyJuryPresidentAccess(userId, existingCriteria.programId);

      // If optionId is being updated, verify the new option exists
      if (
        updateData.optionId &&
        updateData.optionId !== existingCriteria.optionId.toString()
      ) {
        const option = await this.optionRepository.findById(
          updateData.optionId
        );
        if (!option) {
          throw new InvalidOptionError();
        }

        // Check if criteria already exists for this program and new option
        const existingWithNewOption =
          await this.criteriaRepository.existsByProgramAndOption(
            existingCriteria.programId,
            updateData.optionId
          );
        if (existingWithNewOption) {
          throw new CriteriaAlreadyExistsError();
        }
      }

      // Update criteria
      const updatedCriteria = await this.criteriaRepository.update(
        criteriaId,
        updateData
      );

      logger.info(`Criteria ${criteriaId} updated by jury president ${userId}`);
      return updatedCriteria;
    } catch (error) {
      logger.error("Error updating criteria:", error);
      throw error;
    }
  }

  /**
   * Delete criteria assessment (only for jury president)
   * @param {String} criteriaId - Criteria assessment ID
   * @param {String} userId - User ID
   * @returns {Promise<Object>} Deletion result
   */
  async deleteCriteria(criteriaId, userId) {
    try {
      // Find existing criteria
      const existingCriteria = await this.criteriaRepository.findById(
        criteriaId
      );
      if (!existingCriteria) {
        throw new CriteriaNotFoundError();
      }

      // Verify user is jury president for this program
      await this.verifyJuryPresidentAccess(userId, existingCriteria.programId);

      // Delete criteria
      const result = await this.criteriaRepository.delete(criteriaId);

      logger.info(`Criteria ${criteriaId} deleted by jury president ${userId}`);
      return {
        success: true,
        message: "Criteria assessment deleted successfully",
        deletedCriteria: existingCriteria,
      };
    } catch (error) {
      logger.error("Error deleting criteria:", error);
      throw error;
    }
  }

  /**
   * Bulk create criteria assessments (only for jury president)
   * @param {String} programId - Program ID
   * @param {Array} criteriaArray - Array of criteria data
   * @param {String} userId - User ID
   * @returns {Promise<Array>} Array of created criteria assessments
   */
  async bulkCreateCriteria(programId, criteriaArray, userId) {
    try {
      // Verify user is jury president
      await this.verifyJuryPresidentAccess(userId, programId);

      // Verify program exists
      const program = await this.programRepository.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      const createdCriteria = [];
      const errors = [];

      for (const criteriaData of criteriaArray) {
        try {
          // Verify option exists
          const option = await this.optionRepository.findById(
            criteriaData.optionId
          );
          if (!option) {
            errors.push({
              optionId: criteriaData.optionId,
              error: "Option not found",
            });
            continue;
          }

          // Check if criteria already exists
          const existingCriteria =
            await this.criteriaRepository.existsByProgramAndOption(
              programId,
              criteriaData.optionId
            );
          if (existingCriteria) {
            errors.push({
              optionId: criteriaData.optionId,
              error: "Criteria already exists for this option",
            });
            continue;
          }

          // Create criteria
          const newCriteriaData = {
            programId,
            optionId: criteriaData.optionId,
            description: criteriaData.description,
          };

          const createdCriteria_item = await this.criteriaRepository.create(
            newCriteriaData
          );
          createdCriteria.push(createdCriteria_item);
        } catch (error) {
          errors.push({
            optionId: criteriaData.optionId,
            error: error.message,
          });
        }
      }

      logger.info(
        `Bulk created ${createdCriteria.length} criteria by jury president ${userId} for program ${programId}`
      );

      return {
        success: true,
        createdCount: createdCriteria.length,
        errorCount: errors.length,
        createdCriteria,
        errors: errors.length > 0 ? errors : undefined,
      };
    } catch (error) {
      logger.error("Error bulk creating criteria:", error);
      throw error;
    }
  }

  /**
   * Get criteria statistics for a program
   * @param {String} programId - Program ID
   * @param {String} userId - User ID
   * @param {String} lang - Language code (fr/en)
   * @returns {Promise<Object>} Criteria statistics
   */
  async getCriteriaStats(programId, userId, lang = "fr") {
    try {
      // Verify program exists
      const program = await this.programRepository.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      const criteriaCount = await this.criteriaRepository.countByProgram(
        programId
      );
      const criteria = await this.criteriaRepository.findByProgramId(programId);

      // Group by option type or category if available
      const statsByOption = criteria.reduce((acc, criteria) => {
        let optionName = "Unknown";

        if (criteria.optionId) {
          // Use the label based on language
          optionName =
            criteria.optionId[lang] ||
            criteria.optionId.fr ||
            criteria.optionId.name ||
            "Unknown";
        }

        acc[optionName] = (acc[optionName] || 0) + 1;
        return acc;
      }, {});

      return {
        totalCriteria: criteriaCount,
        criteriaByOption: statsByOption,
        program: {
          id: program._id,
          name: program.name,
          code: program.code,
        },
      };
    } catch (error) {
      logger.error("Error getting criteria stats:", error);
      throw error;
    }
  }
}

module.exports = {
  CriteriaAssessmentService: new CriteriaAssessmentService(),
  CriteriaNotFoundError,
  CriteriaAlreadyExistsError,
  InvalidOptionError,
  ProgramNotFoundError,
  UnauthorizedError,
};
