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
const CustomError = require("../exceptions/CustomError");
const Exam = require("../models/Exam");
const Usager = require("../models/Usager");
const User = require("../models/User");
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const MissingRequiredFieldError = require("../exceptions/participant/MissingRequiredFieldError");

// Importation of the new error classes
const InvalidIdError = require("../exceptions/participant/InvalidIdError").default;
const ProgramServiceUnavailableError = require("../exceptions/participant/ProgramServiceUnavailableError");
const ParticipantsFetchError = require("../exceptions/participant/ParticipantsFetchError");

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

// Utility function to validate ObjectIDs
const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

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
      // Validation ID
      if (!isValidObjectId(institutionId)) {
        logger.error(`Invalid institution ID format: ${institutionId}`);
        throw new InvalidIdError();
      }
  
      logger.info(`Getting participants for institution ID: ${institutionId}`);
      
      // Get programs
      const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
      if (!programs) {
        logger.error(`Program service returned null for institution: ${institutionId}`);
        throw new ProgramServiceUnavailableError();
      }
      
      if (programs.length === 0) {
        logger.info(`No programs found for institution ID: ${institutionId}`);
        return [];
      }
      
      logger.info(`Found ${programs.length} programs for institution: ${institutionId}`);
      
      // Retrieving participants
      try {
        const participantsArrays = await Promise.all(
          programs.map(program => {
            logger.info(`Fetching participants for program: ${program._id}`);
            return this.getParticipantsByProgram(program._id);
          })
        );
        
        const allParticipants = participantsArrays.flat();
        logger.info(`Found ${allParticipants.length} total participants for institution: ${institutionId}`);
        
        return allParticipants;
      } catch (fetchError) {
        logger.error(`Error fetching participants: ${fetchError.message}`);
        throw new ParticipantsFetchError();
      }
      
    } catch (error) {
      logger.error(`Failed to get participants: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error; // Propagate custom errors
      }
      throw new ParticipantsFetchError(); // Capture unexpected errors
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
      
      // If details are requested, get the selection rates by program
      let programDetails = [];
      if (includeDetails) {
        const programDetailsPromises = programs.map(program => 
          this.getSelectionRateByProgram(program._id)
        );
        
        programDetails = await Promise.all(programDetailsPromises);
        
        // Add program name for better readability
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

  // Add this method to get the selection rates by program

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

  /**
   * Calculate the growth rate of participants for an institution
   * @param {string} institutionId - ID of the institution
   * @param {number} periodInDays - Period to calculate growth rate (default: 30 days)
   * @returns {Promise<Object>} Growth rate data
   */
  async getParticipantGrowthRate(institutionId, periodInDays = 30) {
    try {
      // Validation of ID
      if (!isValidObjectId(institutionId)) {
        logger.error(`Invalid institution ID format: ${institutionId}`);
        throw new InvalidIdError();
      }

      logger.info(`Calculating growth rate for institution ID: ${institutionId} over ${periodInDays} days`);

      // Retrieving institution programs
      const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
      
      if (!programs) {
        logger.error(`Program service returned null for institution: ${institutionId}`);
        throw new ProgramServiceUnavailableError();
      }
      
      if (programs.length === 0) {
        logger.info(`No programs found for institution ID: ${institutionId}`);
        return {
          growthRate: 0,
          currentCount: 0,
          previousCount: 0,
          periodInDays: periodInDays
        };
      }
      
      const programIds = programs.map(program => program._id);
      
      // Current date
      const currentDate = new Date();
      
      // Previous date (periodInDays days ago)
      const previousDate = new Date();
      previousDate.setDate(previousDate.getDate() - periodInDays);
      
      // Current number of participants
      const currentCount = await Participant.countDocuments({
        programId: { $in: programIds },
        createdAt: { $lte: currentDate }
      });
      
      // Number of participants at the previous date
      const previousCount = await Participant.countDocuments({
        programId: { $in: programIds },
        createdAt: { $lte: previousDate }
      });
      
      // Growth rate calculation
      let growthRate = 0;
      
      if (previousCount > 0) {
        // Formula: ((current value - previous value) / previous value) * 100
        growthRate = ((currentCount - previousCount) / previousCount) * 100;
      } else if (currentCount > 0) {
        // If no participants before but there are now, growth is considered 100%
        growthRate = 100;
      }
      
      // Round to 2 decimal places
      growthRate = Math.round(growthRate * 100) / 100;
      
      logger.info(`Growth rate calculated: ${growthRate}% for institution: ${institutionId}`);
      
      return {
        growthRate,
        currentCount,
        previousCount,
        periodInDays
      };
      
    } catch (error) {
      logger.error(`Failed to calculate growth rate: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Get count of selected participants for an institution
   * @param {string} institutionId - ID of the institution
   * @returns {Promise<number>} Count of selected participants
   */
  async getSelectedParticipantsCount(institutionId) {
    try {
      // Validation of ID
      if (!isValidObjectId(institutionId)) {
        logger.error(`Invalid institution ID format: ${institutionId}`);
        throw new InvalidIdError();
      }

      logger.info(`Getting selected participants count for institution ID: ${institutionId}`);

      // Retrieving institution programs
      const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
      
      if (!programs) {
        logger.error(`Program service returned null for institution: ${institutionId}`);
        throw new ProgramServiceUnavailableError();
      }
      
      if (programs.length === 0) {
        logger.info(`No programs found for institution ID: ${institutionId}`);
        return 0;
      }
      
      logger.info(`Found ${programs.length} programs for institution: ${institutionId}`);
      
      // Retrieve program IDs
      const programIds = programs.map(program => program._id);
      
      // Count active projects for each program
      const selectedCount = await ProgramProject.countDocuments({
        programId: { $in: programIds },
        // Check that the project has at least one active phase
        phases_status: {
          $elemMatch: {
            status: "in_progress",
            // Check that the phase has at least one active step
            steps: {
              $elemMatch: {
                status: "in_progress"
              }
            }
          }
        }
      });
      
      logger.info(`Found ${selectedCount} selected participants for institution: ${institutionId}`);
      
      return selectedCount;
      
    } catch (error) {
      logger.error(`Failed to get selected participants count: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Compare selection rate with previous month for an institution
   * @param {string} institutionId - ID of the institution
   * @returns {Promise<Object>} Selection rate comparison data
   */
  async getSelectionRateComparison(institutionId) {
    try {
      // Validation of ID
      if (!isValidObjectId(institutionId)) {
        logger.error(`Invalid institution ID format: ${institutionId}`);
        throw new InvalidIdError();
      }

      logger.info(`Calculating selection rate comparison for institution: ${institutionId}`);

      // Retrieving institution programs
      const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
      
      if (!programs) {
        logger.error(`Program service returned null for institution: ${institutionId}`);
        throw new ProgramServiceUnavailableError();
      }
      
      if (programs.length === 0) {
        logger.info(`No programs found for institution ID: ${institutionId}`);
        return {
          variationPercentage: 0,
          currentRate: 0,
          previousRate: 0,
          currentMonth: new Date().toLocaleString('fr', { month: 'long', year: 'numeric' }),
          previousMonth: new Date(new Date().setMonth(new Date().getMonth() - 1)).toLocaleString('fr', { month: 'long', year: 'numeric' })
        };
      }
      
      const programIds = programs.map(program => program._id);
      
      // Dates for the current month
      const currentDate = new Date();
      const firstDayCurrentMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const lastDayCurrentMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
      
      // Dates for the previous month
      const firstDayPreviousMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
      const lastDayPreviousMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0);
      
      // Calculation of the selection rate for the current month
      const currentTotalParticipants = await Participant.countDocuments({
        programId: { $in: programIds },
        createdAt: { $lte: lastDayCurrentMonth }
      });
      
      const currentSelectedParticipants = await ProgramProject.countDocuments({
        programId: { $in: programIds },
        createdAt: { $lte: lastDayCurrentMonth },
        phases_status: {
          $elemMatch: {
            status: "in_progress",
            steps: {
              $elemMatch: {
                status: "in_progress"
              }
            }
          }
        }
      });
      
      // Calculation of the selection rate for the previous month
      const previousTotalParticipants = await Participant.countDocuments({
        programId: { $in: programIds },
        createdAt: { $lte: lastDayPreviousMonth }
      });
      
      const previousSelectedParticipants = await ProgramProject.countDocuments({
        programId: { $in: programIds },
        createdAt: { $lte: lastDayPreviousMonth },
        phases_status: {
          $elemMatch: {
            status: "in_progress",
            steps: {
              $elemMatch: {
                status: "in_progress"
              }
            }
          }
        }
      });
      
      // Calculation of the selection rate
      const currentRate = currentTotalParticipants > 0 
        ? (currentSelectedParticipants / currentTotalParticipants) * 100 
        : 0;
        
      const previousRate = previousTotalParticipants > 0 
        ? (previousSelectedParticipants / previousTotalParticipants) * 100 
        : 0;
      
      // Calculation of the selection rate variation
      let variationPercentage = 0;
      
      if (previousRate > 0) {
        variationPercentage = ((currentRate - previousRate) / previousRate) * 100;
      } else if (currentRate > 0) {
        variationPercentage = 100; // If the previous rate was 0, the variation is 100%
      }
      
      // Round to 2 decimal places
      currentRate = Math.round(currentRate * 100) / 100;
      previousRate = Math.round(previousRate * 100) / 100;
      variationPercentage = Math.round(variationPercentage * 100) / 100;
      
      logger.info(`Selection rate comparison calculated: Current=${currentRate}%, Previous=${previousRate}%, Variation=${variationPercentage}%`);
      
      return {
        variationPercentage,
        currentRate,
        previousRate,
        currentMonth: firstDayCurrentMonth.toLocaleString('fr', { month: 'long', year: 'numeric' }),
        previousMonth: firstDayPreviousMonth.toLocaleString('fr', { month: 'long', year: 'numeric' }),
        currentSelectedCount: currentSelectedParticipants,
        currentTotalCount: currentTotalParticipants,
        previousSelectedCount: previousSelectedParticipants,
        previousTotalCount: previousTotalParticipants
      };
      
    } catch (error) {
      logger.error(`Failed to calculate selection rate comparison: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Get participants count by phase and status for an institution
   * @param {string} institutionId - ID de l'institution
   * @returns {Promise<Array>} Données détaillées des participants par phase et statut
   */
  async getParticipantsByPhase(institutionId) {
    try {
      // Validation de l'ID
      if (!isValidObjectId(institutionId)) {
        logger.error(`Format d'ID d'institution invalide: ${institutionId}`);
        throw new InvalidIdError();
      }

      logger.info(`Récupération des participants par phase pour l'institution: ${institutionId}`);

      // Récupérer les programmes de l'institution
      const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
      
      if (!programs || programs.length === 0) {
        logger.info(`Aucun programme trouvé pour l'institution ID: ${institutionId}`);
        return [];
      }
      
      const programIds = programs.map(program => program._id);
      
      // Récupérer toutes les phases de programme pour ces programmes
      const phasePrograms = await mongoose.model('PhaseProgram').find({
        programId: { $in: programIds }
      }).populate('phaseId');
      
      // Regrouper les résultats par phase
      const resultsByPhase = {};
      
      // Initialiser la structure de résultats
      for (const phaseProgram of phasePrograms) {
        const phaseName = phaseProgram.phaseId.name || `Phase ${phaseProgram.order}`;
        const phaseId = phaseProgram.phaseId._id.toString();
        
        if (!resultsByPhase[phaseId]) {
          resultsByPhase[phaseId] = {
            phaseId,
            phaseName,
            statuses: {
              'Current Phase': 0,
              'Locked': 0,
              'Completed': 0
            },
            steps: {}
          };
        }
        
        // Incrémenter le compteur pour le statut de cette phase
        resultsByPhase[phaseId].statuses[phaseProgram.status] += 1;
        
        // Traiter les steps
        for (const step of phaseProgram.steps) {
          const stepId = step.stepId.toString();
          
          if (!resultsByPhase[phaseId].steps[stepId]) {
            resultsByPhase[phaseId].steps[stepId] = {
              stepId,
              statuses: {
                'No Start': 0,
                'In Progress': 0,
                'Completed': 0,
                'Locked': 0
              }
            };
          }
          
          // Incrémenter le compteur pour le statut de ce step
          resultsByPhase[phaseId].steps[stepId].statuses[step.status] += 1;
        }
      }
      
      // Convertir en tableau pour le résultat final
      const results = Object.values(resultsByPhase).map(phase => ({
        phaseId: phase.phaseId,
        phaseName: phase.phaseName,
        statuses: Object.entries(phase.statuses).map(([status, count]) => ({
          status,
          count
        })),
        steps: Object.values(phase.steps).map(step => ({
          stepId: step.stepId,
          statuses: Object.entries(step.statuses).map(([status, count]) => ({
            status,
            count
          }))
        }))
      }));
      
      return results;
      
    } catch (error) {
      logger.error(`Erreur lors de la récupération des participants par phase: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Obtient l'évolution mensuelle du nombre de participants pour une phase spécifique d'un programme
   * @param {string} programId - ID du programme
   * @param {string} phaseId - ID de la phase
   * @returns {Promise<Array>} Données d'évolution mensuelle
   */
  async getParticipantEvolutionByProgramAndPhase(programId, phaseId) {
    try {
      // Validation des IDs
      if (!isValidObjectId(programId)) {
        logger.error(`Format d'ID de programme invalide: ${programId}`);
        throw new InvalidIdError('programId');
      }
      
      if (!isValidObjectId(phaseId)) {
        logger.error(`Format d'ID de phase invalide: ${phaseId}`);
        throw new InvalidIdError('phaseId');
      }
      
      logger.info(`Récupération de l'évolution des participants pour le programme ${programId} et la phase ${phaseId}`);
      
      // Vérifier l'existence du programme
      const program = await Program.findById(programId);
      if (!program) {
        logger.error(`Programme non trouvé: ${programId}`);
        throw new ProgramNotFoundError();
      }
      
      // Récupérer les phases-programmes pour ce programme et cette phase
      const phaseProgram = await mongoose.model('PhaseProgram').findOne({
        programId,
        phaseId
      });
      
      if (!phaseProgram) {
        logger.info(`Aucune phase-programme trouvée pour le programme ${programId} et la phase ${phaseId}`);
        return [];
      }
      
      // Obtenir la date de départ (12 mois en arrière depuis aujourd'hui)
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 12);
      
      // Récupérer les participants liés à ce programme
      const participants = await Participant.find({
        programId,
        createdAt: { $gte: startDate }
      });
      
      // Organiser les données par mois
      const monthlyData = {};
      
      // Initialiser les 12 derniers mois avec 0 participant
      for (let i = 0; i <= 11; i++) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthKey = date.toLocaleString('fr', { month: 'long', year: 'numeric' });
        monthlyData[monthKey] = 0;
      }
      
      // Compter les participants par mois
      participants.forEach(participant => {
        const monthKey = participant.createdAt.toLocaleString('fr', { month: 'long', year: 'numeric' });
        if (monthlyData[monthKey] !== undefined) {
          monthlyData[monthKey]++;
        }
      });
      
      // Convertir en tableau pour le résultat final
      const results = Object.entries(monthlyData).map(([month, numberOfParticipants]) => ({
        month,
        numberOfParticipants
      }));
      
      // Trier par date (du plus ancien au plus récent)
      results.sort((a, b) => {
        const [monthA, yearA] = a.month.split(' ');
        const [monthB, yearB] = b.month.split(' ');
        
        if (yearA !== yearB) {
          return parseInt(yearA) - parseInt(yearB);
        }
        
        const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEPT', 'OCT', 'NOV', 'DEC'];
        return months.indexOf(monthA.toLowerCase()) - months.indexOf(monthB.toLowerCase());
      });
      
      return results;
      
    } catch (error) {
      logger.error(`Erreur lors de la récupération de l'évolution des participants: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }
}

module.exports = new ParticipantService();
