const Participant = require("../models/Participant");
const Program = require("../models/Program");
const { v4: uuidv4 } = require("uuid");
const logger = require("../logger");
const emailService = require("./emailService");
const { ParticipantStatus } = require("../utils/enum");
const mongoose = require('mongoose');
const {
  ParticipantNotFoundError,
  ParticipantCreationFailedError,
  ParticipantAlreadyExistsError,
  InvalidCSVFormatError,
  InvalidStatusTransitionError,
} = require("../exceptions/index");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const Exam = require("../models/Exam");
const Usager = require("../models/Usager");
const User = require("../models/User");
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const MissingRequiredFieldError = require("../exceptions/participant/MissingRequiredFieldError");

const UsagerNotFoundError = require("../exceptions/usager/UsagerNotFoundError");
const UserNotAffiliatedError = require("../exceptions/exam/UserNotAffiliatedError");
const MaxEvaluationsReachedError = require("../exceptions/exam/MaxEvaluationsReachedError");
const UsagerRepository = require("../repositories/UsagerRepository");
const ProgramProject = require("../models/ProgramProject");
const ProjectNotFoundError = require("../exceptions/project/ProjectNotFoundError");
const ParticipantRepository = require("../repositories/ParticipantRepository");
const ProgramRepository = require("../repositories/ProgramRepository");
const programService = require("./programService");
const Institution = require("../models/Institution");

class ParticipantService {
  /**
   * Creates a new participant
   * @param {Object} participantData - Participant data
   * @param {string} baseUrl - Application base URL for registration link
   * @returns {Promise<Object>} Created participant
   * @throws {ParticipantCreationFailedError} If creation fails
   * @throws {ParticipantAlreadyExistsError} If participant already exists for this program
   */
  async createParticipant(participantData) {
    try {
      // Check if program exists
      const program = await Program.findById(participantData.programId);
      if (!program) {
        throw new Error("Program not found");
      }

      // Check if participant with this email already exists for the program
      const existingParticipant = await Participant.findOne({
        email: participantData.email,
        programId: participantData.programId,
      });

      if (existingParticipant) {
        throw new ParticipantAlreadyExistsError();
      }

      // Create participant
      const participant = new Participant({
        ...participantData,
        code: uuidv4().substring(0, 8).toUpperCase(),
        status: ParticipantStatus.PENDING,
        promoterName: participantData.promoterName || null,
        companyName: participantData.companyName || null,
      });

      await participant.save();
      logger.info(`Participant created with ID: ${participant._id}`);

      try {
        // Build registration URL
        const signupUrl = `${process.env.CONFIRM_ACCOUNT_LINK}/register?code=${participant.code}`;

        // Send invitation email
        await emailService.sendMailForInvitation({
          email: participant.email,
          programName: program.name,
          signupUrl,
          code: participant.code,
        });

        // Update participant status after email sent
        await this.updateParticipantStatus(
          participant._id,
          ParticipantStatus.INVITED
        );

        logger.info(`Invitation email sent to participant ${participant._id}`);
      } catch (emailError) {
        logger.error(`Failed to send invitation email: ${emailError.message}`);
        // Don't fail creation if email fails
        // Email can be sent later with sendInvitationEmail
      }

      return participant;
    } catch (error) {
      logger.error(`Failed to create participant: ${error.message}`);
      if (error instanceof ParticipantAlreadyExistsError) {
        throw error;
      }
      throw new ParticipantCreationFailedError();
    }
  }

  /**
   * retrieve participants by program
   * @param {string} programId - Program ID
   * @returns {Promise<Array>} list of participants
   */
  async getParticipantsByProgram(programId) {
    try {
      const participants = await Participant.find({ programId }).sort({
        createdAt: -1,
      });
      return participants;
    } catch (error) {
      logger.error(`Failed to get participants by program: ${error}`);
      throw error;
    }
  }

  
  /**
   * Creates multiple participants from an array of participant data
   * @param {Array<Object>} participantsDataArray - Array of participant data objects
   * @returns {Promise<Array<Object>>} Array of creation results with status and data
   */
  async createMultipleParticipants(participantsDataArray) {
    const { validParticipants, errors } = await this.validateAndPrepareParticipants(participantsDataArray);

    if (!validParticipants.length) return errors;

    try {
      const createdParticipants = await ParticipantRepository.bulkCreate(validParticipants);
      this.sendInvitationsAsync(createdParticipants);
      
      return [
        ...this.formatSuccessResults(createdParticipants),
        ...errors
      ];
    } catch (error) {
      return [
        ...this.handleBulkCreateError(error, validParticipants),
        ...errors
      ];
    }
  }

  // ************Helpers**/
  async validateAndPrepareParticipants(participantsData) {
    const validParticipants = [];
    const errors = [];
  
    for (const data of participantsData) {
      try {
        const validated = await this.validateData(data);
        validParticipants.push({
          ...validated,
          code: uuidv4().substring(0, 8).toUpperCase(),
          status: ParticipantStatus.PENDING
        });
      } catch (error) {
        errors.push(this.formatError(error, data));
      }
    }
  
    return { validParticipants, errors };
  }

  async validateData(data) {
    // Verification of the obligated fields
    if (!data.email) throw new MissingRequiredFieldError('email');
    if (!data.programId) throw new MissingRequiredFieldError('programId');
  
    // Validation of the format of ObjectId
    if (!mongoose.Types.ObjectId.isValid(data.programId)) {
      throw new InvalidProgramIdError(data.programId);
    }
  
    // Verification the existence of the program
    const programExists = await ProgramRepository.findById(data.programId);
    if (!programExists) throw new ProgramNotFoundError(data.programId);
  
    return {
      email: data.email,
      programId: data.programId,
      tel: data.tel || null,
      promoterName: data.promoterName || null,
      companyName: data.companyName || null
    };
  }

  formatError(error, data) {
    const baseError = {
      status: 'error',
      email: data?.email || 'unknown',
      programId: data?.programId || 'unknown',
      details: error.message
    };
  
    if (error instanceof MissingRequiredFieldError || 
        error instanceof ProgramNotFoundError) {
      return { ...baseError, error: error.message };
    }
  
    return { 
      ...baseError, 
      error: 'Validation failed',
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    };
  }

  formatSuccessResults(participants) {
    return participants.map(p => ({
      status: 'success',
      data: p,
      email: p.email,
      message: 'Participant created successfully'
    }));
  }

  handleBulkCreateError(error, participants) {
    return error.code === 11000
      ? participants.map(p => this.formatDuplicateError(p))
      : participants.map(p => this.formatDatabaseError(p, error));
  }

  formatDuplicateError(participant) {
    return {
      status: 'error',
      email: participant.email,
      error: 'Participant already exists',
      details: 'Duplicate key error'
    };
  }

  formatDatabaseError(participant, error) {
    return {
      status: 'error',
      email: participant.email,
      error: 'Database operation failed',
      details: error.message
    };
  }

  async sendInvitationsAsync(participants) {
    try {
      await Promise.all(participants.map(p => 
        emailService.sendMailForInvitation({
          email: p.email,
          signupUrl: `${process.env.CONFIRM_ACCOUNT_LINK}/register?code=${p.code}`
        })
      ));
    } catch (emailError) {
      logger.error('Batch email sending failed', emailError);
    }
  }
  //******Helpers end **/

  /**
   * retrieve participant by code
   * @param {string} code - unique code of participant
   * @returns {Promise<Object>} participant
   * @throws {ParticipantNotFoundError} if participant not found
   * @throws {ProgramNotFoundError} if the program associated doesn't exist
   */
  async getParticipantByCode(code) {
    try {
      // Check that the code is valid (not empty or undefined)
      if (!code) {
        throw new ParticipantNotFoundError();
      }

      const participant = await Participant.findOne({ code });

      if (!participant) {
        throw new ParticipantNotFoundError();
      }

      // Check that the associated program exists
      if (participant.programId) {
        const program = await Program.findById(participant.programId);
        if (!program) {
          logger.warn(
            `Program with ID ${participant.programId} not found for participant with code ${code}`
          );
          throw new ProgramNotFoundError();
        }
      }

      return participant;
    } catch (error) {
      logger.error(`Failed to get participant by code: ${error.message}`);

      // Propagate specific errors
      if (
        error instanceof ParticipantNotFoundError ||
        error instanceof ProgramNotFoundError
      ) {
        throw error;
      }

      throw new GeneralInternalServerError();
    }
  }

  /**
   * Checks if status transition is valid
   * @param {string} currentStatus - Current status
   * @param {string} newStatus - New status
   * @returns {boolean} True if transition is valid, false otherwise
   */
  isValidStatusTransition(currentStatus, newStatus) {
    const validTransitions = {
      [ParticipantStatus.PENDING]: [ParticipantStatus.INVITED],
      [ParticipantStatus.INVITED]: [ParticipantStatus.REGISTERED],
      [ParticipantStatus.REGISTERED]: [ParticipantStatus.COMPLETED],
      [ParticipantStatus.COMPLETED]: [],
    };

    return validTransitions[currentStatus]?.includes(newStatus) || false;
  }

  /**
   * Updates participant status
   * @param {string} participantId - Participant ID
   * @param {string} newStatus - New status
   * @returns {Promise<Object>} Updated participant
   * @throws {ParticipantNotFoundError} If participant not found
   * @throws {InvalidStatusTransitionError} If status transition is invalid
   */
  async updateParticipantStatus(participantId, newStatus) {
    try {
      const participant = await Participant.findById(participantId);
      if (!participant) {
        throw new ParticipantNotFoundError();
      }

      // Check if status transition is valid
      if (!this.isValidStatusTransition(participant.status, newStatus)) {
        throw new InvalidStatusTransitionError(participant.status, newStatus);
      }

      // Update status and associated timestamps
      participant.status = newStatus;

      // Update timestamps based on new status
      if (newStatus === ParticipantStatus.INVITED) {
        participant.invitationSentAt = new Date();
      } else if (newStatus === ParticipantStatus.REGISTERED) {
        participant.registeredAt = new Date();
      } else if (newStatus === ParticipantStatus.COMPLETED) {
        participant.completedAt = new Date();
      }

      await participant.save();
      logger.info(
        `Participant ${participantId} status updated to ${newStatus}`
      );

      return participant;
    } catch (error) {
      logger.error(`Failed to update participant status: ${error.message}`);
      throw error;
    }
  }

  /**
   * Links a user to a participant
   * @param {string} code - Participant code
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} Updated participant
   * @throws {ParticipantNotFoundError} If participant not found
   */
  async linkUsagerToParticipant(code, usagerId) {
    try {
      const participant = await Participant.findOne({ code });
      if (!participant) {
        throw new ParticipantNotFoundError();
      }

      // Update the participant
      participant.usagerId = usagerId;

      // Update status if necessary
      if (
        participant.status === ParticipantStatus.INVITED ||
        participant.status === ParticipantStatus.PENDING
      ) {
        await this.updateParticipantStatus(
          participant._id,
          ParticipantStatus.REGISTERED
        );
      } else {
        await participant.save();
      }

      logger.info(
        `Linked usager ${usagerId} to participant ${participant._id}`
      );

      return participant;
    } catch (error) {
      logger.error(`Failed to link usager to participant: ${error.message}`);
      throw error;
    }
  }
  /**
   * Checks if a user can take an exam for a given project
   * @param {string} usagerId - User ID
   * @param {string} projectId - Project ID
   * @returns {Promise<Object>} Information about remaining evaluations
   * @throws {UsagerNotFoundError} If the user doesn't exist
   */
  async canUserTakeExam(usagerId, projectId) {
    try {
      // Get the user
      const usager = await UsagerRepository.getUsagerById(usagerId);
      if (!usager) {
        logger.warn(`User not found: ${usagerId}`);
        throw new UsagerNotFoundError();
      }

      // Get the user account associated with the usager to get the email
      const user = await User.findById(usager.user_id[0]._id);
      if (!user) {
        logger.warn(
          `User account associated with usager ${usagerId} not found`
        );
        throw new UsagerNotFoundError(
          "User account associated with usager not found"
        );
      }

      // Get all program-project relationships for this project
      const programProjects = await ProgramProject.find({ projectId });

      // if the project is not associated with any program, allow the exam without limit
      if (!programProjects || programProjects.length === 0) {
        return {
          remainingEvaluations: -1, // Unlimited
          message:
            "Project not associated with any program, no evaluation limit",
        };
      }

      // Get all programs associated with this project
      const programIds = programProjects.map((pp) => pp.programId);
      const programs = await Program.find({ _id: { $in: programIds } });

      // Check if the user is a participant in any of these programs
      let userProgram = null;
      let participant = null;

      for (const program of programs) {
        const tempParticipant = await Participant.findOne({
          email: user.email,
          programId: program._id,
        });

        if (tempParticipant) {
          userProgram = program;
          participant = tempParticipant;
          break;
        }
      }

      // if the user is not affiliated with any program, allow the exam without limit
      if (!participant) {
        return {
          remainingEvaluations: -1, // Unlimited
          message: "User not affiliated with any program, no evaluation limit",
        };
      }

      // Get the maximum number of evaluations allowed from the program
      const maxEvaluations = userProgram.numberOfEvaluationsForParticipant;

      // If the limit is 0 or negative, consider there is no limit
      if (maxEvaluations <= 0) {
        return {
          remainingEvaluations: -1, // Unlimited
          message: "No evaluation limit defined for this program",
        };
      }

      // Count the number of exams already taken by the user for this project
      const examCount = await Exam.countDocuments({
        usagerId: usagerId,
        projectId: projectId,
      });

      // Check if the user can take another exam
      if (examCount >= maxEvaluations) {
        const message = `User has already taken the maximum number of evaluations (${maxEvaluations}) for this project`;
        logger.warn(message);
        throw new MaxEvaluationsReachedError(message);
      }

      return {
        remainingEvaluations: maxEvaluations - examCount,
        message: `User can take an evaluation (${examCount}/${maxEvaluations} completed)`,
      };
    } catch (error) {
      logger.error(`Error checking user exams: ${error.message}`);
      throw error; // Propagate the error to be handled by the controller
    }
  }

  /**
   * Get all participants from programs of an institution
   * @param {string} institutionId - Institution ID
   * @returns {Promise<Array>} List of participants
   */
  async getParticipantsByInstitutionId(institutionId) {
    try {
      logger.info(`Getting participants for institution ID: ${institutionId}`);
      
      // Step 1: Get all programs of the institution
      const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
      
      if (!programs || programs.length === 0) {
        logger.info(`No programs found for institution ID: ${institutionId}`);
        return [];
      }
      
      logger.info(`Found ${programs.length} programs for institution ID: ${institutionId}`);
      
      // Step 2: Get all participants for each program
      const participantsPromises = programs.map(program => 
        this.getParticipantsByProgram(program._id)
      );
      
      // Wait for all requests to complete
      const participantsArrays = await Promise.all(participantsPromises);
      
      // Merge all participant arrays into one
      const allParticipants = participantsArrays.flat();
      
      logger.info(`Found a total of ${allParticipants.length} participants for institution ID: ${institutionId}`);
      
      return allParticipants;
    } catch (error) {
      logger.error(`Failed to get participants by institution: ${error.stack}`);
      throw error;
    }
  }

  /**
   * Get participant count evolution for an institution
   * @param {string} institutionId - Institution ID
   * @param {number} daysInterval - Number of days to compare (default: 1 day)
   * @returns {Promise<Object>} Evolution data
   */
  async getParticipantCountEvolution(institutionId, daysInterval = 1) {
    try {
      logger.info(`Getting participant count evolution for institution ID: ${institutionId}`);
      
      // Get current date and previous date
      const currentDate = new Date();
      const previousDate = new Date();
      previousDate.setDate(previousDate.getDate() - daysInterval);
      
      // Format dates to start/end of days
      const today = new Date(currentDate.setHours(23, 59, 59, 999));
      const startOfToday = new Date(currentDate);
      startOfToday.setHours(0, 0, 0, 0);
      
      const previousDay = new Date(previousDate.setHours(23, 59, 59, 999));
      const startOfPreviousDay = new Date(previousDate);
      startOfPreviousDay.setHours(0, 0, 0, 0);
      
      // Get programs of the institution
      const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
      
      if (!programs || programs.length === 0) {
        logger.info(`No programs found for institution ID: ${institutionId}`);
        return {
          currentCount: 0,
          previousCount: 0,
          difference: 0,
          percentageChange: 0,
          trend: 'stable'
        };
      }
      
      const programIds = programs.map(program => program._id);
      
      // Count all participants until today
      const currentTotalCount = await Participant.countDocuments({
        programId: { $in: programIds },
        createdAt: { $lte: today }
      });
      
      // Count all participants until previous day
      const previousTotalCount = await Participant.countDocuments({
        programId: { $in: programIds },
        createdAt: { $lte: previousDay }
      });
      
      // Count participants added today
      const todayCount = await Participant.countDocuments({
        programId: { $in: programIds },
        createdAt: { $gte: startOfToday, $lte: today }
      });
      
      // Count participants added on previous day
      const previousDayCount = await Participant.countDocuments({
        programId: { $in: programIds },
        createdAt: { $gte: startOfPreviousDay, $lte: previousDay }
      });
      
      // Calculate difference and percentage change
      const difference = todayCount - previousDayCount;
      let percentageChange = 0;
      
      if (previousDayCount > 0) {
        percentageChange = ((todayCount - previousDayCount) / previousDayCount) * 100;
      } else if (todayCount > 0) {
        percentageChange = 100; // If previous day had 0, and today has some, that's 100% increase
      }
      
      // Determine trend
      let trend = 'stable';
      if (percentageChange > 0) {
        trend = 'increasing';
      } else if (percentageChange < 0) {
        trend = 'decreasing';
      }
      
      return {
        currentTotalCount,
        previousTotalCount,
        todayCount,
        previousDayCount,
        difference,
        percentageChange: parseFloat(percentageChange.toFixed(2)),
        trend
      };
    } catch (error) {
      logger.error(`Error in getParticipantCountEvolution: ${error.stack}`);
      throw error;
    }
  }

  /**
   * Get selection rate of participants for all programs of an institution
   * @param {string} institutionId - Institution ID
   * @returns {Promise<Object>} Selection rate data
   */
  async getParticipantSelectionRate(institutionId, includeDetails = false) {
    try {
      logger.info(`Getting participant selection rate for institution ID: ${institutionId}`);
      
      // Get programs of the institution
      const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
      
      if (!programs || programs.length === 0) {
        logger.info(`No programs found for institution ID: ${institutionId}`);
        return {
          totalParticipants: 0,
          selectedParticipants: 0,
          selectionRate: 0,
          programsAnalyzed: 0
        };
      }
      
      const programIds = programs.map(program => program._id);
      
      // Count total registered participants (those who have at least started the process)
      const totalParticipants = await Participant.countDocuments({
        programId: { $in: programIds },
        status: { $in: [
          ParticipantStatus.REGISTERED, 
          ParticipantStatus.PROCESSING, 
          ParticipantStatus.SELECTED, 
          ParticipantStatus.REJECTED, 
          ParticipantStatus.COMPLETED
        ]}
      });
      
      // Count selected participants (those who have been selected after evaluation)
      const selectedParticipants = await Participant.countDocuments({
        programId: { $in: programIds },
        status: { $in: [ParticipantStatus.SELECTED, ParticipantStatus.COMPLETED] }
      });
      
      // Calculate selection rate
      let selectionRate = 0;
      if (totalParticipants > 0) {
        selectionRate = (selectedParticipants / totalParticipants) * 100;
      }
      
      // Get monthly comparison for trend analysis
      const currentDate = new Date();
      const lastMonthDate = new Date();
      lastMonthDate.setMonth(lastMonthDate.getMonth() - 1);
      
      // Selection rate for previous month
      const lastMonthTotalParticipants = await Participant.countDocuments({
        programId: { $in: programIds },
        status: { $in: [
          ParticipantStatus.REGISTERED, 
          ParticipantStatus.PROCESSING, 
          ParticipantStatus.SELECTED, 
          ParticipantStatus.REJECTED, 
          ParticipantStatus.COMPLETED
        ]},
        createdAt: { $lte: lastMonthDate }
      });
      
      const lastMonthSelectedParticipants = await Participant.countDocuments({
        programId: { $in: programIds },
        status: { $in: [ParticipantStatus.SELECTED, ParticipantStatus.COMPLETED] },
        createdAt: { $lte: lastMonthDate }
      });
      
      let lastMonthSelectionRate = 0;
      if (lastMonthTotalParticipants > 0) {
        lastMonthSelectionRate = (lastMonthSelectedParticipants / lastMonthTotalParticipants) * 100;
      }
      
      // Calculate change in selection rate
      const selectionRateChange = selectionRate - lastMonthSelectionRate;
      
      // Determine trend
      let trend = 'stable';
      if (selectionRateChange > 0) {
        trend = 'increasing';
      } else if (selectionRateChange < 0) {
        trend = 'decreasing';
      }
      
      // Si on demande les détails par programme
      let programDetails = [];
      if (includeDetails) {
        const programDetailsPromises = programs.map(program => 
          this.getSelectionRateByProgram(program._id)
        );
        
        programDetails = await Promise.all(programDetailsPromises);
        
        // Ajout du nom du programme pour plus de lisibilité
        programDetails = programDetails.map((detail, index) => ({
          ...detail,
          programName: programs[index].name
        }));
      }
      
      return {
        totalParticipants,
        selectedParticipants,
        selectionRate: parseFloat(selectionRate.toFixed(2)),
        lastMonthSelectionRate: parseFloat(lastMonthSelectionRate.toFixed(2)),
        selectionRateChange: parseFloat(selectionRateChange.toFixed(2)),
        trend,
        programsAnalyzed: programs.length,
        programDetails: includeDetails ? programDetails : undefined
      };
    } catch (error) {
      logger.error(`Error in getParticipantSelectionRate: ${error.stack}`);
      throw error;
    }
  }

  // Ajoutez cette méthode pour obtenir les taux par programme

  async getSelectionRateByProgram(programId) {
    const totalParticipants = await Participant.countDocuments({
      programId: programId,
      status: { $in: [
        ParticipantStatus.REGISTERED, 
        ParticipantStatus.PROCESSING, 
        ParticipantStatus.SELECTED, 
        ParticipantStatus.REJECTED, 
        ParticipantStatus.COMPLETED
      ]}
    });
    
    const selectedParticipants = await Participant.countDocuments({
      programId: programId,
      status: { $in: [ParticipantStatus.SELECTED, ParticipantStatus.COMPLETED] }
    });
    
    let selectionRate = 0;
    if (totalParticipants > 0) {
      selectionRate = (selectedParticipants / totalParticipants) * 100;
    }
    
    return {
      programId,
      totalParticipants,
      selectedParticipants,
      selectionRate: parseFloat(selectionRate.toFixed(2))
    };
  }

  /**
   * Get global selection rate of participants across all programs
   * @returns {Promise<Object>} Global selection rate data
   */
  async getGlobalParticipantSelectionRate() {
    try {
      logger.info('Getting global participant selection rate');
      
      // Count total registered participants (those who have at least started the process)
      const totalParticipants = await Participant.countDocuments({
        status: { $in: [
          ParticipantStatus.REGISTERED, 
          ParticipantStatus.PROCESSING, 
          ParticipantStatus.SELECTED, 
          ParticipantStatus.REJECTED, 
          ParticipantStatus.COMPLETED
        ]}
      });
      
      // Count selected participants (those who have been selected after evaluation)
      const selectedParticipants = await Participant.countDocuments({
        status: { $in: [ParticipantStatus.SELECTED, ParticipantStatus.COMPLETED] }
      });
      
      // Calculate selection rate
      let selectionRate = 0;
      if (totalParticipants > 0) {
        selectionRate = (selectedParticipants / totalParticipants) * 100;
      }
      
      // Get monthly comparison for trend analysis
      const currentDate = new Date();
      const lastMonthDate = new Date();
      lastMonthDate.setMonth(lastMonthDate.getMonth() - 1);
      
      // Selection rate for previous month
      const lastMonthTotalParticipants = await Participant.countDocuments({
        status: { $in: [
          ParticipantStatus.REGISTERED, 
          ParticipantStatus.PROCESSING, 
          ParticipantStatus.SELECTED, 
          ParticipantStatus.REJECTED, 
          ParticipantStatus.COMPLETED
        ]},
        createdAt: { $lte: lastMonthDate }
      });
      
      const lastMonthSelectedParticipants = await Participant.countDocuments({
        status: { $in: [ParticipantStatus.SELECTED, ParticipantStatus.COMPLETED] },
        createdAt: { $lte: lastMonthDate }
      });
      
      let lastMonthSelectionRate = 0;
      if (lastMonthTotalParticipants > 0) {
        lastMonthSelectionRate = (lastMonthSelectedParticipants / lastMonthTotalParticipants) * 100;
      }
      
      // Calculate change in selection rate
      const selectionRateChange = selectionRate - lastMonthSelectionRate;
      
      // Determine trend
      let trend = 'stable';
      if (selectionRateChange > 0) {
        trend = 'increasing';
      } else if (selectionRateChange < 0) {
        trend = 'decreasing';
      }
      
      // Count total programs
      const totalPrograms = await Program.countDocuments({});
      
      return {
        totalParticipants,
        selectedParticipants,
        selectionRate: parseFloat(selectionRate.toFixed(2)),
        lastMonthSelectionRate: parseFloat(lastMonthSelectionRate.toFixed(2)),
        selectionRateChange: parseFloat(selectionRateChange.toFixed(2)),
        trend,
        totalPrograms
      };
    } catch (error) {
      logger.error(`Error in getGlobalParticipantSelectionRate: ${error.stack}`);
      throw error;
    }
  }

  /**
   * Compare selection rates between institutions
   * @param {number} limit - Number of top institutions to return (default: 10)
   * @returns {Promise<Array>} Comparison data between institutions
   */
  async compareInstitutionSelectionRates(limit = 10) {
    try {
      logger.info(`Comparing selection rates between institutions (limit: ${limit})`);
      
      // Get all institutions
      const institutions = await Institution.find({}).limit(limit);
      
      // Calculate selection rate for each institution
      const institutionRatesPromises = institutions.map(async institution => {
        const selectionRateData = await this.getParticipantSelectionRate(institution._id);
        
        return {
          institutionId: institution._id,
          institutionName: institution.name,
          selectionRate: selectionRateData.selectionRate,
          totalParticipants: selectionRateData.totalParticipants,
          selectedParticipants: selectionRateData.selectedParticipants,
          trend: selectionRateData.trend
        };
      });
      
      let institutionRates = await Promise.all(institutionRatesPromises);
      
      // Sort by selection rate (highest first)
      institutionRates = institutionRates.sort((a, b) => b.selectionRate - a.selectionRate);
      
      // Calculate global average for comparison
      const globalData = await this.getGlobalParticipantSelectionRate();
      const globalAverage = globalData.selectionRate;
      
      return {
        institutions: institutionRates,
        globalAverage,
        highestRate: institutionRates.length > 0 ? institutionRates[0].selectionRate : 0,
        lowestRate: institutionRates.length > 0 ? institutionRates[institutionRates.length - 1].selectionRate : 0
      };
    } catch (error) {
      logger.error(`Error in compareInstitutionSelectionRates: ${error.stack}`);
      throw error;
    }
  }
}

module.exports = new ParticipantService();
