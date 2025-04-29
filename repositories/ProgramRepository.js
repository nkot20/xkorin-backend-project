const Program = require("../models/Program");
const mongoose = require("mongoose");
const Exam = require("../models/Exam");
const Participant = require("../models/Participant");
const ProgramProject = require("../models/ProgramProject");
const Project = require("../models/Project");
const PhaseProgram = require("../models/PhaseProgram");
const {
  CandidaturesFetchFailedError,
  CandidaturesNotFoundError,
  CandidaturesSchemaError,
  CandidaturesProjectNotFoundError,
  CandidatureDetailNotFoundError,
} = require("../exceptions/candidatures");
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const logger = require("../logger");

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

  /**
   * Get candidatures of a user for a program
   * @param {string} programId - Program ID
   * @param {string} usagerId - User ID
   * @returns {Array} List of candidatures with detailed information
   */
  async getUserCandidatures(programId, usagerId) {
    try {
      // Get the program-project associations for this user and program
      const programProjects = await ProgramProject.find({ programId })
        .populate({
          path: "projectId",
          match: { usagerId },
          select: "title financingNeeds usagerId createdAt",
        })
        .populate({
          path: "programId",
          select: "name acronym logoProgram",
          populate: {
            path: "institutionId",
            select: "name",
          },
        })
        .populate({
          path: "phases_status.phaseId",
          select: "name",
        })
        .populate({
          path: "phases_status.steps.stepId",
          select: "name",
        });

      // Filter out any null projects (in case there are programs without matching projects)
      return programProjects
        .filter((pp) => pp.projectId !== null)
        .map((pp) => {
          // Find current phase (in_progress)
          const currentPhase =
            pp.phases_status.find((p) => p.status === "in_progress") ||
            pp.phases_status[0];

          // Find current step (in_progress)
          const currentStep =
            (currentPhase &&
              currentPhase.steps.find((s) => s.status === "in_progress")) ||
            (currentPhase && currentPhase.steps[0]);

          return {
            programProjectId: pp._id,
            programId: pp.programId._id,
            programName: pp.programId.name,
            programAcronym: pp.programId.acronym,
            programLogo: pp.programId.logoProgram,
            institutionName: pp.programId.institutionId
              ? pp.programId.institutionId.name
              : null,
            projectId: pp.projectId._id,
            projectTitle: pp.projectId.title,
            submissionDate: pp.projectId.createdAt,
            requestedAmount: pp.projectId.financingNeeds,
            currentPhase: currentPhase
              ? {
                  phaseId: currentPhase.phaseId._id,
                  phaseName: currentPhase.phaseId.name,
                  phaseStatus: currentPhase.status,
                }
              : null,
            currentStep: currentStep
              ? {
                  stepId: currentStep.stepId._id,
                  stepName: currentStep.stepId.name,
                  stepStatus: currentStep.status,
                }
              : null,
            initialIndex: pp.initialIndex,
            auditedIndex: pp.auditedIndex,
            lastIndex: pp.lastIndex,
          };
        });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get all candidatures of a user across all programs
   * @param {string} usagerId - User ID
   * @returns {Array} List of all candidatures with detailed information
   */
  async getAllUserCandidatures(usagerId) {
    try {
      // Find all projects belonging to this user
      const userProjects = await Project.find({ usagerId }).select(
        "_id title financingNeeds createdAt"
      );

      if (!userProjects || userProjects.length === 0) {
        throw new CandidaturesNotFoundError();
      }

      const projectIds = userProjects.map((project) => project._id);

      // Get all program-project associations for these projects without populate
      const programProjects = await ProgramProject.find({
        projectId: { $in: projectIds },
      });

      if (!programProjects || programProjects.length === 0) {
        throw new CandidaturesNotFoundError();
      }

      try {
        // Get all program IDs
        const programIds = programProjects.map((pp) => pp.programId);

        // Fetch programs separately
        const programs = await Program.find({
          _id: { $in: programIds },
        }).select("_id name acronym logoProgram institutionId");

        // Create map for quick lookup
        const programsMap = {};
        programs.forEach((program) => {
          programsMap[program._id.toString()] = program;
        });

        // Get all institution IDs
        const institutionIds = programs
          .filter((program) => program.institutionId)
          .map((program) => program.institutionId);

        // Fetch institutions separately using the raw mongoose approach
        const institutions = await mongoose.connection
          .collection("institutions")
          .find({ _id: { $in: institutionIds } })
          .toArray();

        // Create map for quick lookup
        const institutionsMap = {};
        institutions.forEach((institution) => {
          institutionsMap[institution._id.toString()] = institution;
        });

        // Get all phase and step IDs
        const phaseIds = [];
        const stepIds = [];

        programProjects.forEach((pp) => {
          if (pp.phases_status && pp.phases_status.length > 0) {
            pp.phases_status.forEach((phase) => {
              if (phase.phaseId) phaseIds.push(phase.phaseId);

              if (phase.steps && phase.steps.length > 0) {
                phase.steps.forEach((step) => {
                  if (step.stepId) stepIds.push(step.stepId);
                });
              }
            });
          }
        });

        // Fetch phases separately
        const phases = await mongoose.connection
          .collection("phases")
          .find({ _id: { $in: phaseIds } })
          .toArray();

        // Create map for quick lookup
        const phasesMap = {};
        phases.forEach((phase) => {
          phasesMap[phase._id.toString()] = phase;
        });

        // Fetch steps separately
        const steps = await mongoose.connection
          .collection("steps")
          .find({ _id: { $in: stepIds } })
          .toArray();

        // Create map for quick lookup
        const stepsMap = {};
        steps.forEach((step) => {
          stepsMap[step._id.toString()] = step;
        });

        // Create map for projects
        const projectsMap = {};
        userProjects.forEach((project) => {
          projectsMap[project._id.toString()] = project;
        });

        // Format the candidatures
        const candidatures = programProjects
          .filter((pp) => {
            const programExists = programsMap[pp.programId.toString()];
            const projectExists = projectsMap[pp.projectId.toString()];
            return programExists && projectExists;
          })
          .map((pp) => {
            const program = programsMap[pp.programId.toString()];
            const project = projectsMap[pp.projectId.toString()];

            if (!project) {
              throw new CandidaturesProjectNotFoundError();
            }

            let institutionName = null;
            if (
              program.institutionId &&
              institutionsMap[program.institutionId.toString()]
            ) {
              institutionName =
                institutionsMap[program.institutionId.toString()].name;
            }

            // Find current phase (in_progress)
            let currentPhase = null;
            if (pp.phases_status && pp.phases_status.length > 0) {
              const phaseObj =
                pp.phases_status.find((p) => p.status === "in_progress") ||
                pp.phases_status[0];

              if (
                phaseObj &&
                phaseObj.phaseId &&
                phasesMap[phaseObj.phaseId.toString()]
              ) {
                currentPhase = {
                  phaseId: phaseObj.phaseId,
                  phaseName: phasesMap[phaseObj.phaseId.toString()].name,
                  phaseStatus: phaseObj.status,
                };
              }
            }

            // Find current step (in_progress)
            let currentStep = null;
            if (currentPhase && pp.phases_status) {
              const phaseObj = pp.phases_status.find(
                (p) => p.phaseId.toString() === currentPhase.phaseId.toString()
              );

              if (phaseObj && phaseObj.steps && phaseObj.steps.length > 0) {
                const stepObj =
                  phaseObj.steps.find((s) => s.status === "in_progress") ||
                  phaseObj.steps[0];

                if (
                  stepObj &&
                  stepObj.stepId &&
                  stepsMap[stepObj.stepId.toString()]
                ) {
                  currentStep = {
                    stepId: stepObj.stepId,
                    stepName: stepsMap[stepObj.stepId.toString()].name,
                    stepStatus: stepObj.status,
                  };
                }
              }
            }

            return {
              programProject: {
                _id: pp._id,
                initialIndex: pp.initialIndex,
                auditedIndex: pp.auditedIndex,
                lastIndex: pp.lastIndex,
              },
              program: {
                _id: program._id,
                name: program.name,
                acronym: program.acronym,
                logoProgram: program.logoProgram,
                institutionId: program.institutionId,
                institutionName: institutionName,
              },
              project: {
                _id: project._id,
                title: project.title,
                financingNeeds: project.financingNeeds,
                createdAt: project.createdAt,
              },
              currentPhase: currentPhase
                ? {
                    _id: currentPhase.phaseId,
                    name: currentPhase.phaseName,
                    status: currentPhase.phaseStatus,
                  }
                : null,
              currentStep: currentStep
                ? {
                    _id: currentStep.stepId,
                    name: currentStep.stepName,
                    status: currentStep.stepStatus,
                  }
                : null,
            };
          });

        if (candidatures.length === 0) {
          throw new CandidaturesNotFoundError();
        }

        return candidatures;
      } catch (schemaError) {
        // Capture specific schema errors and rethrow as appropriate
        if (
          schemaError instanceof CandidaturesProjectNotFoundError ||
          schemaError instanceof CandidaturesNotFoundError
        ) {
          throw schemaError;
        }
        throw new CandidaturesSchemaError();
      }
    } catch (error) {
      // Pass through known errors
      if (
        error instanceof CandidaturesNotFoundError ||
        error instanceof CandidaturesSchemaError ||
        error instanceof CandidaturesProjectNotFoundError
      ) {
        throw error;
      }
      // Wrap unknown errors
      throw new CandidaturesFetchFailedError();
    }
  }

  /**
   * Helper method to format phases from program project data
   * @param {Object} programProject - The program project object
   * @param {Object} phaseInfoMap - Map of phase information
   * @returns {Array} Formatted phases array
   */
  formatPhasesFromProgramProject(programProject, phaseInfoMap) {
    const phases = [];

    if (
      programProject.phases_status &&
      programProject.phases_status.length > 0
    ) {
      programProject.phases_status.forEach((phaseStatus) => {
        const phaseId = phaseStatus.phaseId.toString();
        const phaseInfo = phaseInfoMap[phaseId];

        if (phaseInfo) {
          const formattedSteps = [];

          if (phaseStatus.steps && phaseStatus.steps.length > 0) {
            // Find the corresponding phase program to get step details
            const matchingPhaseProgram = phasePrograms.find(
              (pp) => pp.phaseId && pp.phaseId._id.toString() === phaseId
            );

            if (matchingPhaseProgram) {
              // Create map for step info
              const stepInfoMap = {};
              matchingPhaseProgram.steps.forEach((step) => {
                if (step.stepId) {
                  stepInfoMap[step.stepId._id.toString()] = {
                    name: step.stepId.name,
                    description: step.description || step.stepId.description,
                  };
                }
              });

              // Format each step in this phase
              phaseStatus.steps.forEach((stepStatus) => {
                const stepId = stepStatus.stepId.toString();
                const stepInfo = stepInfoMap[stepId];

                if (stepInfo) {
                  formattedSteps.push({
                    stepId: stepStatus.stepId,
                    stepName: stepInfo.name,
                    stepDescription: stepInfo.description,
                    status: stepStatus.status,
                    isCurrentStep: false, // Will be updated below
                  });
                }
              });
            }
          }

          phases.push({
            phaseId: phaseStatus.phaseId,
            phaseName: phaseInfo.name,
            phaseOrder: phaseInfo.order,
            status: phaseStatus.status,
            steps: formattedSteps,
            isCurrentPhase: phaseStatus.status === "in_progress",
          });
        }
      });

      // Sort phases by their order from the program
      phases.sort((a, b) => a.phaseOrder - b.phaseOrder);
    }

    return phases;
  }

  // Helper function to determine application status
  getApplicationStatus(programProject, phases) {
    // Check if any phase is marked as "in_progress"
    const currentPhase = phases.find((p) => p.isCurrentPhase);

    if (!currentPhase) {
      return "Submitted"; // Default status if no phase is in progress
    }

    // Check if this is the final "Post Financing Support" phase
    const isPostFinancingSupport =
      currentPhase.phaseName &&
      currentPhase.phaseName.toLowerCase().includes("post financing support");

    // If we have a current phase, check its state
    switch (currentPhase.status) {
      case "in_progress":
        if (isPostFinancingSupport) {
          return "Post-Financing Support";
        }
        return "Application Under Study";
      case "completed":
        // If the Post Financing Support phase is completed, the application is fully completed
        if (isPostFinancingSupport) {
          return "Support Completed";
        }
        // If the last phase is completed, the application is ready for post-financing
        if (currentPhase.phaseOrder === phases.length - 1) {
          return "Completed";
        }
        // Otherwise, look at the next phase
        const nextPhase = phases.find(
          (p) => p.phaseOrder === currentPhase.phaseOrder + 1
        );
        if (
          nextPhase &&
          nextPhase.phaseName.toLowerCase().includes("post financing support")
        ) {
          return "Ready for Post-Financing Support";
        }
        return nextPhase ? `Ready for ${nextPhase.phaseName}` : "In Progress";
      case "failed":
        return "Rejected";
      default:
        return "In Progress";
    }
  }

  /**
   * Get detailed information about a specific candidature
   * @param {string} programProjectId - ID of the program-project relationship
   * @returns {Object} Detailed information about the candidature
   */
  async getCandidatureDetail(programProjectId) {
    try {
      // Convert string ID to ObjectId
      const objectId = new mongoose.Types.ObjectId(programProjectId);

      // Get the program-project association
      const programProject = await ProgramProject.findById(objectId);

      if (!programProject) {
        throw new CandidatureDetailNotFoundError();
      }

      // Get project information
      const project = await Project.findById(programProject.projectId);

      if (!project) {
        throw new CandidaturesProjectNotFoundError();
      }

      // Get program information
      const program = await Program.findById(programProject.programId);

      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Get participant information (candidature)
      const usager = await mongoose.connection
        .collection("usagers")
        .findOne({ _id: project.usagerId });

      // Find participant based on user's email or phone number
      let participant = null;
      if (usager) {
        logger.info("Usager found:", usager._id.toString());
        logger.info("Usager user_id:", JSON.stringify(usager.user_id));

        let user = null;

        // If user_id is an array, try each ID
        if (Array.isArray(usager.user_id)) {
          logger.info("user_id is an array, trying each ID");
          for (const userId of usager.user_id) {
            user = await mongoose.connection
              .collection("users")
              .findOne({ _id: userId });

            if (user) {
              logger.info("User found with ID:", userId);
              break;
            }
          }
        } else {
          // Otherwise, try directly
          user = await mongoose.connection
            .collection("users")
            .findOne({ _id: usager.user_id });
        }

        if (user) {
          logger.info(
            "Associated user found:",
            user._id.toString(),
            "Email:",
            user.email
          );
        } else {
          logger.info("No user found for this usager");

          // Direct search by email
          const userByEmail = await mongoose.connection
            .collection("users")
            .findOne({ email: { $exists: true } });

          if (userByEmail) {
            logger.info(
              "Alternative search: user found by email:",
              userByEmail.email
            );
            user = userByEmail;
          }
        }

        // Build the query dynamically and safely
        const orConditions = [];

        if (user && user.email) {
          orConditions.push({ email: user.email, programId: program._id });
        }

        if (usager.mobile_no) {
          orConditions.push({ tel: usager.mobile_no, programId: program._id });
        }

        // Direct search for participants by programId
        logger.info("Direct search by programId:", program._id.toString());
        const allParticipants = await Participant.find({
          programId: program._id,
        }).lean();
        logger.info(
          "Total number of participants for this program:",
          allParticipants.length
        );

        if (allParticipants.length > 0) {
          logger.info(
            "List of participant emails:",
            allParticipants.map((p) => p.email).join(", ")
          );
        }

        // Only search if we have valid criteria
        if (orConditions.length > 0) {
          logger.info(
            "Searching participant with query:",
            JSON.stringify({ $or: orConditions })
          );
          participant = await Participant.findOne({ $or: orConditions }).lean();
          logger.info(
            "Participant found:",
            participant ? participant._id.toString() : "None"
          );
        } else {
          logger.info("No identification data to search for participant");

          // If we have at least one participant, use the first one
          if (allParticipants.length > 0) {
            participant = allParticipants[0];
            logger.info(
              "Using first participant found:",
              participant._id.toString()
            );
          }
        }
      } else {
        logger.info(
          "No usager found for this project:",
          project._id.toString()
        );
      }

      // Get institution information if available
      let institution = null;
      if (program.institutionId) {
        institution = await mongoose.connection
          .collection("institutions")
          .findOne({ _id: program.institutionId });
      }

      // Get PhaseProgram information for this program (ordered phases)
      const phasePrograms = await PhaseProgram.find({ programId: program._id })
        .populate("phaseId")
        .populate("steps.stepId")
        .sort({ order: 1 });

      // Map to store phase name by ID for later use
      const phaseInfoMap = {};
      phasePrograms.forEach((phaseProgram) => {
        if (phaseProgram.phaseId) {
          phaseInfoMap[phaseProgram.phaseId._id.toString()] = {
            name: phaseProgram.phaseId.name,
            order: phaseProgram.order,
          };
        }
      });

      // Build phases array from candidature's phases_status
      const phases = [];

      if (
        programProject.phases_status &&
        programProject.phases_status.length > 0
      ) {
        // Collect all phase IDs and step IDs that need to be fetched
        const phaseIds = programProject.phases_status.map(
          (phase) => phase.phaseId
        );
        const stepIds = [];
        programProject.phases_status.forEach((phase) => {
          if (phase.steps && phase.steps.length > 0) {
            phase.steps.forEach((step) => {
              stepIds.push(step.stepId);
            });
          }
        });

        // Fetch phases and steps directly from MongoDB as a backup
        const phasesData = await mongoose.connection
          .collection("phases")
          .find({ _id: { $in: phaseIds } })
          .toArray();

        const stepsData = await mongoose.connection
          .collection("steps")
          .find({ _id: { $in: stepIds } })
          .toArray();

        // Create maps for direct lookup
        const phasesDataMap = {};
        phasesData.forEach((phase) => {
          phasesDataMap[phase._id.toString()] = phase;
        });

        const stepsDataMap = {};
        stepsData.forEach((step) => {
          stepsDataMap[step._id.toString()] = step;
        });

        // For each phase status in the candidature
        programProject.phases_status.forEach((phaseStatus, phaseIndex) => {
          const phaseId = phaseStatus.phaseId.toString();

          // First try to get info from phaseInfoMap
          const phaseInfo = phaseInfoMap[phaseId];

          // If not found in phaseInfoMap, use direct data from MongoDB
          if (phaseInfo) {
            // Use phaseInfo as before
            const formattedSteps = [];

            if (phaseStatus.steps && phaseStatus.steps.length > 0) {
              // Find the corresponding phase program to get step details
              const matchingPhaseProgram = phasePrograms.find(
                (pp) => pp.phaseId && pp.phaseId._id.toString() === phaseId
              );

              if (matchingPhaseProgram) {
                // Create map for step info
                const stepInfoMap = {};
                matchingPhaseProgram.steps.forEach((step) => {
                  if (step.stepId) {
                    stepInfoMap[step.stepId._id.toString()] = {
                      name: step.stepId.name,
                      description: step.description || step.stepId.description,
                    };
                  }
                });

                // Format each step in this phase
                phaseStatus.steps.forEach((stepStatus) => {
                  const stepId = stepStatus.stepId.toString();
                  const stepInfo = stepInfoMap[stepId];

                  if (stepInfo) {
                    formattedSteps.push({
                      stepId: stepStatus.stepId,
                      stepName: stepInfo.name,
                      stepDescription: stepInfo.description,
                      status: stepStatus.status,
                      isCurrentStep: false, // Will be updated below
                    });
                  }
                });
              }
            }

            phases.push({
              phaseId: phaseStatus.phaseId,
              phaseName: phaseInfo.name,
              phaseOrder: phaseInfo.order,
              status: phaseStatus.status,
              steps: formattedSteps,
              isCurrentPhase: phaseStatus.status === "in_progress",
            });
          } else {
            // Fallback to direct MongoDB data
            const phaseData = phasesDataMap[phaseId];

            if (phaseData) {
              const formattedSteps = [];

              if (phaseStatus.steps && phaseStatus.steps.length > 0) {
                phaseStatus.steps.forEach((stepStatus) => {
                  const stepId = stepStatus.stepId.toString();
                  const stepData = stepsDataMap[stepId];

                  if (stepData) {
                    formattedSteps.push({
                      stepId: stepStatus.stepId,
                      stepName: stepData.name || "Step",
                      stepDescription: stepData.description || "",
                      status: stepStatus.status,
                      isCurrentStep: stepStatus.status === "in_progress",
                    });
                  } else {
                    // Fallback for step
                    formattedSteps.push({
                      stepId: stepStatus.stepId,
                      stepName: "Step " + stepId.substring(0, 5),
                      status: stepStatus.status,
                      isCurrentStep: stepStatus.status === "in_progress",
                    });
                  }
                });
              }

              phases.push({
                phaseId: phaseStatus.phaseId,
                phaseName: phaseData.name || "Phase",
                phaseOrder: phaseIndex, // Use the array index as order
                status: phaseStatus.status,
                steps: formattedSteps,
                isCurrentPhase: phaseStatus.status === "in_progress",
              });
            } else {
              // Ultimate fallback if neither source has the phase info
              const formattedSteps = [];

              if (phaseStatus.steps && phaseStatus.steps.length > 0) {
                phaseStatus.steps.forEach((stepStatus, stepIndex) => {
                  formattedSteps.push({
                    stepId: stepStatus.stepId,
                    stepName: "Step " + (stepIndex + 1),
                    status: stepStatus.status,
                    isCurrentStep: stepStatus.status === "in_progress",
                  });
                });
              }

              phases.push({
                phaseId: phaseStatus.phaseId,
                phaseName: "Phase " + (phaseIndex + 1),
                phaseOrder: phaseIndex, // Use the array index as order
                status: phaseStatus.status,
                steps: formattedSteps,
                isCurrentPhase: phaseStatus.status === "in_progress",
              });
            }
          }
        });

        // Sort phases by their order from the program
        phases.sort((a, b) => a.phaseOrder - b.phaseOrder);

        // Find current phase and step
        const currentPhase = phases.find((p) => p.isCurrentPhase);
        if (currentPhase && currentPhase.steps.length > 0) {
          const currentStep = currentPhase.steps.find(
            (s) => s.status === "in_progress"
          );
          if (currentStep) {
            currentStep.isCurrentStep = true;
          } else {
            // If no in_progress step is found, mark the first step
            currentPhase.steps[0].isCurrentStep = true;
          }
        }
      }

      // Format response
      return {
        programProject: {
          _id: programProject._id,
          initialIndex: programProject.initialIndex,
          auditedIndex: programProject.auditedIndex,
          lastIndex: programProject.lastIndex,
          status: this.getApplicationStatus(programProject, phases),
        },
        program: {
          _id: program._id,
          name: program.name,
          acronym: program.acronym || "",
          logoProgram: program.logoProgram || "",
          description: program.description || "",
          generalObjectives: program.generalObjectives || "",
          specificObjectives: program.specificObjectives || "",
          institutionId: program.institutionId,
          institutionName: institution
            ? institution.name
            : "Unknown Institution",
        },
        project: {
          _id: project._id,
          title: project.title,
          createdAt: project.createdAt,
          financingNeeds: project.financingNeeds,
          description: project.description,
          location: project.location,
          marketAvailability: project.marketAvailability,
          hasBusinessPlan: project.hasBusinessPlan,
          activitySector: project.activitySector,
        },
        phases: phases,
        candidature: participant
          ? {
              _id: participant._id,
              email: participant.email,
              tel: participant.tel,
              promoterName: participant.promoterName,
              companyName: participant.companyName,
              status: participant.status,
              registeredAt: participant.registeredAt,
              formData: participant.formData || {},
            }
          : null,
      };
    } catch (error) {
      // Pass through known errors
      if (
        error instanceof CandidaturesNotFoundError ||
        error instanceof CandidaturesProjectNotFoundError ||
        error instanceof ProgramNotFoundError ||
        error instanceof CandidatureDetailNotFoundError
      ) {
        throw error;
      }
      // Log the error
      console.error("Error in getCandidatureDetail:", error);
      // Wrap other errors
      throw new CandidaturesFetchFailedError();
    }
  }
}

module.exports = new ProgramRepository();
