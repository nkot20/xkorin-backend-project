const ProgramRepository = require("../repositories/ProgramRepository");
const ProgramService = require("../services/ProgramService");
const handleErrorResponse = (res, error, lang = "fr") => {
  const statusCode = error.statusCode || 500;
  const message =
    error.message ||
    (lang === "fr" ? "Une erreur est survenue" : "An error occurred");

  return res.status(statusCode).json({
    success: false,
    message,
  });
};
class ProgramController {
  async listProgramsByInstitution(req, res, next) {
    const options = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
      search: req.query.search || "",
      sortDirection: req.query.order === "asc" ? -1 : 1,
      sortBy: req.query.sort || "createdAt",
    };

    try {
      const response = await ProgramService.listProgramsByInstitution(
        req.params.institutionId,
        options
      );

      const pagination = {
        hasNextPage: response.pagination.hasNextPage,
        hasPrevPage: response.pagination.hasPrevPage,
        limit: response.pagination.limit,
        nextPage: response.pagination.nextPage,
        page: response.pagination.page - 1,
        pagingCounter: response.pagination.pagingCounter,
        prevPage: response.pagination.prevPage,
        totalDocs: response.pagination.totalDocs,
        totalPages: response.pagination.totalPages,
      };

      res.status(200).json({ programs: response.programs, pagination });
    } catch (error) {
      console.error("Error in controller:", error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }

  /**
   * Create a new program.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async create(req, res, next) {
    try {
      const { institutionId } = req.params;
      const payload = { ...req.body, institutionId };
      const program = await ProgramService.create(payload);
      res
        .status(200)
        .json({ message: "Program created successfully", program });
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({ message: error || "Error during user signin." });
      }
    }
  }

  /**
   * Update an existing program.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async update(req, res, next) {
    try {
      const programId = req.params.id;
      const payload = req.body;
      const updatedProgram = await ProgramService.update(programId, payload);
      res
        .status(200)
        .json({ message: "Program updated successfully", updatedProgram });
    } catch (error) {
      next(error);
    }
  }

  /**
   * List programs by institution without pagination.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async listWithoutPagination(req, res, next) {
    try {
      const institutionId = req.params.institutionId;
      const programs =
        await ProgramService.listProgramsByInstitutionWithoutPagination(
          institutionId
        );
      res.status(200).json(programs);
    } catch (error) {
      next(error);
    }
  }

  /**
   * List programs by institution with pagination.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async listWithPagination(req, res, next) {
    try {
      const institutionId = req.params.institutionId;
      const options = {
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 10,
        search: req.query.search || "",
        sortDirection: req.query.order === "asc" ? -1 : 1,
        sortBy: req.query.sort || "createdAt",
      };
      const response = await ProgramService.listProgramsByInstitution(
        institutionId,
        options
      );

      const pagination = {
        hasNextPage: response.hasNextPage,
        hasPrevPage: response.hasPrevPage,
        limit: response.limit,
        nextPage: response.nextPage,
        page: response.page - 1,
        pagingCounter: response.pagingCounter,
        prevPage: response.prevPage,
        totalDocs: response.totalDocs,
        totalPages: response.totalPages,
      };

      res.status(200).json({ programs: response.docs, pagination });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Archive a program.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async archive(req, res, next) {
    try {
      const programId = req.params.id;
      const archivedProgram = await ProgramService.archiveProgram(programId);
      res
        .status(200)
        .json({ message: "Program archived successfully", archivedProgram });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all programs.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async getAll(req, res, next) {
    try {
      const programs = await ProgramService.getAll();
      res.status(200).json(programs);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get program details by ID.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async getDetails(req, res, next) {
    try {
      const programId = req.params.id;
      const details = await ProgramService.getById(programId);
      res.status(200).json(details);
    } catch (error) {
      next(error);
    }
  }

  async getDetailsByCode(req, res, next) {
    try {
      const programCode = req.params.code;
      const details = await ProgramService.getDetailsByCode(programCode);
      res.status(200).json(details);
    } catch (error) {
      next(error);
    }
  }
  /// newwww
  async getUserPrograms(req, res) {
    try {
      const { userId } = req.params;
      const programs = await ProgramService.getUserPrograms(userId);
      res.status(200).json(programs);
    } catch (error) {
      handleErrorResponse(res, error, req.lang);
    }
  }
  //done
  async countProgramsByStatus() {
    try {
      const statuses = Object.values(ProgramStatus);

      const statusCounts = {};
      for (const status of statuses) {
        const count = await ProgramRepository.countByStatus(status);
        statusCounts[status] = count;
      }

      return statusCounts;
    } catch (error) {
      throw error;
    }
  }

  async getProgramsAffiliatedByUsagerId(req, res) {
    try {
      const usagerId = req.params.usagerId;

      const response = await ProgramService.getProgramsAffiliatedByUsagerId(
        usagerId
      );

      res.status(200).json(response);
    } catch (error) {
      logger.error(
        "Error in getProgramsAffiliatedByUsagerId controller:",
        error
      );
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }

      res.status(400).json({ message: error.message });
    }
  }

  /**
   * Add a user to a program
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @returns {Object} Updated program
   */
  async addUsagerToProgram(req, res) {
    try {
      const { programId, usagerId } = req.body;

      const updatedProgram = await ProgramService.addUsagerToProgram(
        programId,
        usagerId
      );

      return res.status(200).json({
        success: true,
        message: "Usager added to program successfully",
        data: updatedProgram,
      });
    } catch (error) {
      logger.error(`Error in addUsagerToProgram: ${error.message}`);

      return res.status(500).json({
        success: false,
        message: error.message || "Failed to add usager to program",
      });
    }
  }

  /**
   * Remove a user from a program
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @returns {Object} Updated program
   */
  async removeUsagerFromProgram(req, res) {
    try {
      const { programId, usagerId } = req.body;

      const updatedProgram = await ProgramService.removeUsagerFromProgram(
        programId,
        usagerId
      );

      return res.status(200).json({
        success: true,
        message: "Usager removed from program successfully",
        data: updatedProgram,
      });
    } catch (error) {
      logger.error(`Error in removeUsagerFromProgram: ${error.message}`);

      return res.status(500).json({
        success: false,
        message: error.message || "Failed to remove usager from program",
      });
    }
  }

  /**
   * Get all programs with their associated users
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @returns {Object} List of programs with their users
   */
  async getProgramsWithUsagers(req, res) {
    try {
      const programs = await ProgramService.getProgramsWithUsagers();

      return res.status(200).json({
        success: true,
        data: programs,
      });
    } catch (error) {
      logger.error(`Error in getProgramsWithUsagers: ${error.message}`);

      return res.status(500).json({
        success: false,
        message: error.message || "Failed to get programs with usagers",
      });
    }
  }
}

module.exports = new ProgramController();
