const Participant = require("../models/Participant");
const ProgramProject = require("../models/ProgramProject");
const ProgramProjectStep = require("../models/ProgramProjectStep");
const User = require("../models/User");
const Organization = require("../models/Organization");
const UserOrganisation = require("../models/UserOrganisation");
const Project = require("../models/Project");
const Program = require("../models/Program");
const logger = require("../logger");
const mongoose = require("mongoose");
const { ParticipantStatus } = require("../utils/enum");
const emailService = require("./emailService");
const { ProgramNotFoundError } = require("../exceptions");

// Helper function to validate ObjectId
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

class ParticipantServiceNew {
  /**
   * Get participants by program with full structured information
   * @param {Object} filters - Filter options
   * @returns {Promise<Object>} Participants with pagination data
   */
  async getParticipantsByProgramWithFilters(filters) {
    try {
      const {
        programId,
        phaseId,
        stepId,
        status,
        page = 1,
        limit = 20,
      } = filters;

      logger.info(
        `Getting participants for program ${programId} with filters:`,
        {
          phaseId,
          stepId,
          status,
          page,
          limit,
        }
      );

      // Build aggregation pipeline
      const pipeline = [
        // 1. Match participants for the program
        {
          $match: {
            programId: new mongoose.Types.ObjectId(programId),
            ...(status && { status })
          }
        },

        // 2. Lookup ProgramProject - We need to find the project for this participant
        // Since there's no direct link, we'll match by programId and hope for 1-to-1 relationship
        {
          $lookup: {
            from: "programprojects",
            localField: "programId",
            foreignField: "programId",
            as: "programProjects"
          }
        },

        // 3. Unwind program projects
        {
          $unwind: {
            path: "$programProjects",
            preserveNullAndEmptyArrays: true
          }
        },

        // 4. Lookup Project details
        {
          $lookup: {
            from: "projects",
            localField: "programProjects.projectId",
            foreignField: "_id",
            as: "project"
          }
        },

        // 5. Lookup User details via project
        {
          $lookup: {
            from: "users",
            let: { projectUserId: { $arrayElemAt: ["$project.usagerId", 0] } },
            pipeline: [
              { $match: { $expr: { $eq: ["$_id", "$$projectUserId"] } } }
            ],
            as: "user"
          }
        },

        // 6. Lookup UserOrganisation
        {
          $lookup: {
            from: "userorganizations",
            let: { userId: { $arrayElemAt: ["$user._id", 0] } },
            pipeline: [
              { $match: { $expr: { $eq: ["$user_id", "$$userId"] } } }
            ],
            as: "userOrganisation"
          }
        },

        // 7. Lookup Organization
        {
          $lookup: {
            from: "organizations",
            let: { orgId: { $arrayElemAt: ["$userOrganisation.organisation_id", 0] } },
            pipeline: [
              { $match: { $expr: { $eq: ["$_id", "$$orgId"] } } }
            ],
            as: "organization"
          }
        },

        // 8. Lookup ProgramProjectSteps with better matching
        {
          $lookup: {
            from: "programprojectsteps",
            let: { programProjectId: "$programProjects._id" },
            pipeline: [
              {
                $match: {
                  $expr: { $eq: ["$programProjectId", "$$programProjectId"] }
                }
              }
            ],
            as: "projectSteps"
          }
        },

        // 9. Lookup Step details
        {
          $lookup: {
            from: "steps",
            localField: "projectSteps.stepId",
            foreignField: "_id",
            as: "stepDetails"
          }
        },

        // 10. Structure the final result
        {
          $project: {
            _id: 1,
            email: 1,
            tel: 1,
            status: 1,
            eligibilityPercentage: 1,
            registeredAt: 1,
            promoterName: 1,
            companyName: 1,
            
            // User information
            user: {
              $arrayElemAt: ["$user", 0]
            },
            
            // Organization information
            organization: {
              $arrayElemAt: ["$organization", 0]
            },
            
            // UserOrganisation information
            userOrganisation: {
              $arrayElemAt: ["$userOrganisation", 0]
            },
            
            // Project information
            project: {
              $arrayElemAt: ["$project", 0]
            },
            
            // DEBUG: Add debug information
            debug: {
              hasProgramProject: { $ne: ["$programProjects", null] },
              projectStepsCount: { $size: { $ifNull: ["$projectSteps", []] } },
              programProjectId: "$programProjects._id"
            },
            
            // Project status from ProgramProjectSteps
            projectStatus: {
              currentStep: {
                $arrayElemAt: [
                  {
                    $filter: {
                      input: "$projectSteps",
                      cond: { $ne: ["$$this.status", "locked"] }
                    }
                  },
                  -1
                ]
              },
              allSteps: "$projectSteps"
            },
            
            createdAt: 1,
            updatedAt: 1
          }
        },

        // 11. Apply step filter if provided
        ...(stepId ? [{
          $match: {
            "projectStatus.currentStep.stepId": new mongoose.Types.ObjectId(stepId)
          }
        }] : []),

        // 12. Sort by registration date
        { $sort: { registeredAt: -1 } }
      ];

      // Count total for pagination
      const countPipeline = [...pipeline, { $count: "total" }];
      const countResult = await Participant.aggregate(countPipeline);
      const totalCount = countResult.length > 0 ? countResult[0].total : 0;

      // Add pagination
      pipeline.push({ $skip: (page - 1) * limit });
      pipeline.push({ $limit: limit });

      // Execute aggregation
      const participants = await Participant.aggregate(pipeline);

      const totalPages = Math.ceil(totalCount / limit);

      logger.info(
        `Found ${participants.length} participants (${totalCount} total) for program ${programId}`
      );

      return {
        participants,
        totalCount,
        totalPages,
        currentPage: page,
      };
    } catch (error) {
      logger.error(
        `Failed to get participants with filters: ${error.message}`,
        {
          filters,
          error: error.stack,
        }
      );
      throw error;
    }
  }

  /**
   * Process participants approval/rejection based on eligibility threshold
   * @param {string} programId - Program ID
   * @param {number} threshold - Eligibility threshold percentage (0-100)
   * @param {boolean} sendEmails - Whether to send notification emails
   * @returns {Promise<Object>} - Results of the processing
   */
  async processParticipantsByThreshold(
    programId,
    threshold = 70,
    sendEmails = true
  ) {
    try {
      // Validate program ID
      if (!isValidObjectId(programId)) {
        throw new Error("Invalid program ID");
      }

      // Validate threshold
      if (threshold < 0 || threshold > 100) {
        throw new Error("Threshold must be between 0 and 100");
      }

      // Get program information
      const program = await Program.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Update program status to IN_PROGRESS when processing participants
      program.status = "In progress";
      await program.save();

      // Get all participants for this program who are still registered (not yet processed)
      const participants = await Participant.find({
        programId,
        status: {
          $in: [ParticipantStatus.REGISTERED, ParticipantStatus.INVITED],
        },
      });

      if (participants.length === 0) {
        return {
          message: "No participants found for processing",
          approved: 0,
          rejected: 0,
          totalProcessed: 0,
          emailResults: {
            successful: 0,
            failed: 0,
          },
        };
      }

      const approvedParticipants = [];
      const rejectedParticipants = [];

      // Process each participant based on threshold
      for (const participant of participants) {
        const eligibilityPercentage = participant.eligibilityPercentage || 0;

        if (eligibilityPercentage >= threshold) {
          // Approve participant
          participant.status = ParticipantStatus.APPROVED;
          participant.approvedAt = new Date();
          approvedParticipants.push(participant);

          // Update project status to approved
          const programProject = await ProgramProject.findOne({
            programId,
            // Match by participant email/tel or other criteria
          });

          if (programProject) {
            const ProgramProjectStepService = require("./ProgramProjectStepService");
            await ProgramProjectStepService.updateStepStatus(
              programProject._id,
              "CANDIDATURE_APPROVED",
              {
                eligibilityPercentage,
                approvedAt: new Date(),
                approvedByThreshold: true,
                threshold
              }
            );
          }
        } else {
          // Reject participant
          participant.status = ParticipantStatus.REJECTED;
          participant.rejectedAt = new Date();
          rejectedParticipants.push(participant);

          // Update project status to rejected
          const programProject = await ProgramProject.findOne({
            programId,
            // Match by participant email/tel or other criteria
          });

          if (programProject) {
            const ProgramProjectStepService = require("./ProgramProjectStepService");
            await ProgramProjectStepService.updateStepStatus(
              programProject._id,
              "CANDIDATURE_REJECTED",
              {
                eligibilityPercentage,
                rejectedAt: new Date(),
                rejectedByThreshold: true,
                threshold,
                rejectionReason: `Eligibility percentage (${eligibilityPercentage}%) below threshold (${threshold}%)`
              }
            );
          }
        }

        await participant.save();
      }

      logger.info(
        `Processed ${participants.length} participants for program ${programId}: ${approvedParticipants.length} approved, ${rejectedParticipants.length} rejected`
      );

      // Send notification emails if requested
      let emailResults = { successful: 0, failed: 0 };
      if (sendEmails) {
        try {
          // Send approval emails
          const approvalEmailResults = await Promise.allSettled(
            approvedParticipants.map((participant) =>
              emailService.sendApprovalEmail({
                email: participant.email,
                participantName: participant.promoterName || "Participant",
                programName: program.name,
                eligibilityPercentage: participant.eligibilityPercentage,
              })
            )
          );

          // Send rejection emails
          const rejectionEmailResults = await Promise.allSettled(
            rejectedParticipants.map((participant) =>
              emailService.sendRejectionEmail({
                email: participant.email,
                participantName: participant.promoterName || "Participant",
                programName: program.name,
                eligibilityPercentage: participant.eligibilityPercentage,
                threshold: threshold,
              })
            )
          );

          // Count successful emails
          emailResults.successful = [
            ...approvalEmailResults,
            ...rejectionEmailResults,
          ].filter((result) => result.status === "fulfilled").length;

          emailResults.failed = [
            ...approvalEmailResults,
            ...rejectionEmailResults,
          ].filter((result) => result.status === "rejected").length;

          logger.info(
            `Email notifications sent: ${emailResults.successful} successful, ${emailResults.failed} failed`
          );
        } catch (emailError) {
          logger.error(
            `Error sending notification emails: ${emailError.message}`
          );
          // Continue without failing the entire process
        }
      }

      return {
        message: "Participants processed successfully",
        approved: approvedParticipants.length,
        rejected: rejectedParticipants.length,
        totalProcessed: participants.length,
        threshold: threshold,
        emailResults,
        program: {
          id: program._id,
          name: program.name,
          acronym: program.acronym,
        },
      };
    } catch (error) {
      logger.error(
        `Failed to process participants by threshold: ${error.message}`,
        {
          programId,
          threshold,
          error: error.stack,
        }
      );
      throw error;
    }
  }
}

module.exports = new ParticipantServiceNew();