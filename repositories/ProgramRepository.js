const Program = require("../models/Program");
const mongoose = require("mongoose");
const Exam = require("../models/Exam");
const Participant = require("../models/Participant");

class ProgramRepository {
  async findOneByName(name) {
    try {
      return await Program.findOne({ name });
    } catch (error) {
      throw error;
    }
  }

  async save(program) {
    try {
      return await Program.create(program);
    } catch (error) {
      throw error;
    }
  }

  async updateOne(id, payload) {
    try {
      return await Program.updateOne({ _id: id }, payload);
    } catch (error) {
      throw error;
    }
  }

  async find() {
    try {
      return await Program.find();
    } catch (error) {
      throw error;
    }
  }

  async findById(id) {
    try {
      return await Program.findById(id);
    } catch (error) {
      throw error;
    }
  }

  async findByCode(code) {
    try {
      const program = await Program.findOne({ code });

      if (!program) {
        throw new Error(`Program with code "${code}" not found`);
      }

      return program;
    } catch (error) {
      console.error(`Error finding program by code "${code}":`, error.message);
      throw new Error(
        "An error occurred while fetching the program by code. Please try again."
      );
    }
  }

  async findByInstitutionWithoutPagination(institutionId) {
    try {
      const programs = await Program.find({ institutionId });

      // Get the number of participants for each program
      const programsWithParticipantCount = await Promise.all(
        programs.map(async (program) => {
          const participantCount = await Participant.countDocuments({
            programId: program._id,
          });

          return {
            ...program.toObject(),
            actualParticipantCount: participantCount,
          };
        })
      );

      return programsWithParticipantCount;
    } catch (error) {
      throw error;
    }
  }

  async aggregate(aggregationPipeline) {
    try {
      return await Program.aggregate(aggregationPipeline);
    } catch (error) {
      throw error;
    }
  }

  async aggregatePaginate(aggregate, options) {
    try {
      return await Program.aggregatePaginate(aggregate, options);
    } catch (error) {
      throw error;
    }
  }

  async archiveProgram(id) {
    try {
      return await Program.updateOne({ _id: id }, { archived: true });
    } catch (error) {
      throw error;
    }
  }

  async findByInstitutionId(id) {
    try {
      return await Program.find({ id }).exec();
    } catch (error) {
      throw error;
    }
  }

  async countByStatus(status) {
    return Program.countDocuments({ status });
  }

  async findByStatus(status) {
    try {
      return await Program.find({ status }).exec();
    } catch (error) {
      throw error;
    }
  }

  async findDistinctProgramIdsByUsagerId(usagerId) {
    return Exam.distinct("programId", { usagerId });
  }

  async addCompanyToProgram(programId, companyId) {
    return await Program.findByIdAndUpdate(
      programId,
      { $addToSet: { companies: companyId } },
      { new: true }
    ).exec();
  }

  async removeCompanyFromProgram(programId, companyId) {
    return await Program.findByIdAndUpdate(
      programId,
      { $pull: { companies: companyId } },
      { new: true }
    ).exec();
  }

  async getProgramsWithCompanies(query = {}) {
    return await Program.find(query).populate("companies").exec();
  }

  async incrementEvaluationsCount(programId) {
    return await Program.findByIdAndUpdate(
      programId,
      { $inc: { nombre_evaluations: 1 } },
      { new: true }
    ).exec();
  }

  async findByInstitutionWithPagination(institutionId, options) {
    try {
      const {
        page = 1,
        limit = 10,
        search = "",
        sortBy = "createdAt",
        sortDirection = -1,
      } = options;
      const skip = (page - 1) * limit;

      // Create a regular expression for the search
      const searchRegex = new RegExp(search, "i");

      // Query to find programs
      const query = {
        institutionId: new mongoose.Types.ObjectId(institutionId),
        $or: [
          { name: { $regex: searchRegex } },
          { targetName: { $regex: searchRegex } },
        ],
      };

      // Get programs with pagination and sorting
      const programs = await Program.find(query)
        .select(
          "code name archived createdAt updatedAt targetInstitutionId numberOfParticipants amount status"
        )
        .sort({ [sortBy]: sortDirection })
        .skip(skip)
        .limit(limit);

      // Get the total number of programs to calculate pagination
      const totalPrograms = await Program.countDocuments(query);

      // Enrich each program with the actual number of participants
      const programsWithParticipantCount = await Promise.all(
        programs.map(async (program) => {
          const participantCount = await Participant.countDocuments({
            programId: program._id,
          });

          return {
            ...program.toObject(),
            actualParticipantCount: participantCount,
          };
        })
      );

      // Calculate pagination information
      const totalPages = Math.ceil(totalPrograms / limit);
      const hasNextPage = page < totalPages;
      const hasPrevPage = page > 1;

      return {
        programs: programsWithParticipantCount,
        pagination: {
          hasNextPage,
          hasPrevPage,
          limit,
          nextPage: hasNextPage ? page + 1 : null,
          page,
          pagingCounter: skip + 1,
          prevPage: hasPrevPage ? page - 1 : null,
          totalDocs: totalPrograms,
          totalPages,
        },
      };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new ProgramRepository();
