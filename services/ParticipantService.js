const Participant = require("../models/Participant");
const Program = require("../models/Program");
const { v4: uuidv4 } = require("uuid");
const logger = require("../logger");
const emailService = require("./emailService");
const { ParticipantStatus } = require("../utils/enum");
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
const UsagerNotFoundError = require("../exceptions/usager/UsagerNotFoundError");
const UserNotAffiliatedError = require("../exceptions/exam/UserNotAffiliatedError");
const MaxEvaluationsReachedError = require("../exceptions/exam/MaxEvaluationsReachedError");
const UsagerRepository = require("../repositories/UsagerRepository");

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
   * retrieve participant by code
   * @param {string} code - unique code of participant
   * @returns {Promise<Object>} participant
   * @throws {ParticipantNotFoundError} if participant not found
   */
  async getParticipantByCode(code) {
    try {
      const participant = await Participant.findOne({ code });
      if (!participant) {
        throw new ParticipantNotFoundError();
      }
      return participant;
    } catch (error) {
      logger.error(`Failed to get participant by code: ${error.message}`);
      if (error instanceof ParticipantNotFoundError) {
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
   * Checks if a user can take an exam for a given program
   * @param {string} usagerId - User ID
   * @param {string} programId - Program ID
   * @returns {Promise<Object>} Information about remaining evaluations
   * @throws {ProgramNotFoundError} If the program doesn't exist
   * @throws {UsagerNotFoundError} If the user doesn't exist
   * @throws {UserNotAffiliatedError} If the user is not affiliated with the program
   * @throws {MaxEvaluationsReachedError} If the user has reached the maximum number of evaluations
   */
  async canUserTakeExam(usagerId, programId) {
    try {
      // Get the program to know the maximum number of evaluations
      const program = await Program.findById(programId);
      if (!program) {
        logger.warn(`Program not found: ${programId}`);
        throw new ProgramNotFoundError();
      }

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

      // Get the email from the user
      const email = user.email;

      // Find the participant corresponding to this email for this program
      const participant = await Participant.findOne({
        email: email,
        programId: programId,
      });

      if (!participant) {
        logger.warn(
          `User ${usagerId} with email ${email} is not registered for program ${programId}`
        );
        throw new UserNotAffiliatedError();
      }

      // Get the maximum number of evaluations allowed
      const maxEvaluations = program.numberOfEvaluationsForParticipant;

      // If the limit is 0 or negative, consider there is no limit
      if (maxEvaluations <= 0) {
        return {
          remainingEvaluations: -1, // Unlimited
          message: "No evaluation limit defined for this program",
        };
      }

      // Count the number of exams already taken by the user for this program
      const examCount = await Exam.countDocuments({
        usagerId: usagerId,
        programId: programId,
      });

      // Check if the user can take another exam
      if (examCount >= maxEvaluations) {
        const message = `User has already taken the maximum number of evaluations (${maxEvaluations}) for this program`;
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
   * Creates multiple participants from a CSV file
   * @param {Array<Object>} participantsData - Tableau de participants
   * @param {string} institutionId - ID de l'institution
   * @returns {Promise<Array<Object>>} Liste des participants créés
   * @throws {ValidationError} Si les données sont invalides
   */
  async createParticipantsFromCSV(participantsData, institutionId) {
    try {
      if (!Array.isArray(participantsData)) {
        throw new ValidationError("Invalid input: expected an array of participants");
      }

      const createdParticipants = [];

      // Parcourir chaque participant et l'ajouter à la base de données
      for (const participantData of participantsData) {
        // Ajouter l'institutionId aux données du participant
        const participant = await Participant.create({
          ...participantData,
          institutionId,
        });

        createdParticipants.push(participant);
      }

      logger.info(
        `Created ${createdParticipants.length} participants for institution ${institutionId}`
      );

      return createdParticipants;
    } catch (error) {
      logger.error(`Failed to create participants from CSV: ${error.message}`);
      throw error;
    }
  }
}

module.exports = new ParticipantService();
