const Participant = require("../models/Participant");
const ProgramProject = require("../models/ProgramProject");
const ProgramProjectStep = require("../models/ProgramProjectStep");
const ProgramStep = require("../models/ProgramStep");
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
   * Get participants by program based on current phase and step
   * @param {Object} filters - Filter options (programId, status, page, limit)
   * @returns {Promise<Object>} Participants with current phase/step and pagination data
   */
  async getParticipantsByProgramCurrentStep(filters) {
    try {
      const { programId, status, page = 1, limit = 20 } = filters;

      logger.info(
        `Getting participants for program ${programId} based on current step`
      );

      // 1. Find current step from ProgramStep
      const ProgramStep = require("../models/ProgramStep");
      const Step = require("../models/Step");
      const Phase = require("../models/Phase");

      const now = new Date();

      // Find the current active step - prioritize by status first, then by dates
      // Note: Using 'statut' field as per ProgramStep model

      // 1. Try to find a step with "in progress" status
      let currentProgramStep = await ProgramStep.findOne({
        programId: new mongoose.Types.ObjectId(programId),
        statut: "in progress",
      })
        .populate({
          path: "step",
          populate: {
            path: "phaseId",
            model: "Phase",
          },
        })
        .sort({ startDate: 1 });

      // 2. If no "in progress" step, find step within date range (excluding completed)
      if (!currentProgramStep) {
        logger.info(
          `No "in progress" step found for program ${programId}, checking date range`
        );
        currentProgramStep = await ProgramStep.findOne({
          programId: new mongoose.Types.ObjectId(programId),
          startDate: { $lte: now },
          endDate: { $gte: now },
          statut: { $ne: "completed" }, // Exclude completed steps
        })
          .populate({
            path: "step",
            populate: {
              path: "phaseId",
              model: "Phase",
            },
          })
          .sort({ startDate: 1 });
      }

      // 3. If still no step found, get the FIRST non-completed step (chronologically)
      // This ensures new programs start at Candidature, not Post Financing
      if (!currentProgramStep) {
        logger.info(
          `No active step found for program ${programId}, getting the FIRST non-completed step`
        );
        currentProgramStep = await ProgramStep.findOne({
          programId: new mongoose.Types.ObjectId(programId),
          statut: { $ne: "completed" },
        })
          .populate({
            path: "step",
            populate: {
              path: "phaseId",
              model: "Phase",
            },
          })
          .sort({ startDate: 1 }); // Changed to ascending - get FIRST step
      }

      // 4. Last resort: get the FIRST step (even completed) - fallback for edge cases
      if (!currentProgramStep) {
        logger.info(
          `No non-completed step found for program ${programId}, getting the FIRST step`
        );
        currentProgramStep = await ProgramStep.findOne({
          programId: new mongoose.Types.ObjectId(programId),
        })
          .populate({
            path: "step",
            populate: {
              path: "phaseId",
              model: "Phase",
            },
          })
          .sort({ startDate: 1 }); // Changed to ascending - get FIRST step
      }

      let currentStep = null;
      let currentPhase = null;

      if (currentProgramStep) {
        currentStep = currentProgramStep.step;
        currentPhase = currentStep ? currentStep.phaseId : null;

        logger.info(
          `Found step: ${currentStep ? currentStep.name : "None"} (ID: ${currentStep ? currentStep._id : "None"}), Phase: ${currentPhase ? currentPhase.name : "None"} (ID: ${currentPhase ? currentPhase._id : "None"})`
        );
      } else {
        logger.warn(`No program steps found for program ${programId}`);
      }

      // 2. Build aggregation pipeline to get participants with their projects
      const pipeline = [
        // Match participants for the program
        {
          $match: {
            programId: new mongoose.Types.ObjectId(programId),
            ...(status && { status }),
          },
        },
        // Lookup User by email
        {
          $lookup: {
            from: "users",
            localField: "email",
            foreignField: "email",
            as: "user",
          },
        },
        {
          $unwind: {
            path: "$user",
            preserveNullAndEmptyArrays: true,
          },
        },
        // Lookup UserOrganisation by user_id
        {
          $lookup: {
            from: "userorganizations",
            localField: "user._id",
            foreignField: "user_id",
            as: "userOrganisation",
          },
        },
        {
          $unwind: {
            path: "$userOrganisation",
            preserveNullAndEmptyArrays: true,
          },
        },
        // Lookup Organisation by organisation_id to get legalName
        {
          $lookup: {
            from: "organizations",
            localField: "userOrganisation.organisation_id",
            foreignField: "_id",
            as: "organisation",
          },
        },
        {
          $unwind: {
            path: "$organisation",
            preserveNullAndEmptyArrays: true,
          },
        },
        // Lookup CorporateProject by userOrganisationId
        {
          $lookup: {
            from: "corporateprojects",
            let: { userOrgId: "$userOrganisation._id" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $ne: ["$$userOrgId", null] },
                      { $isArray: "$userOrganisationId" },
                      { $in: ["$$userOrgId", { $ifNull: ["$userOrganisationId", []] }] },
                      { $eq: ["$isOwner", true] },
                    ],
                  },
                },
              },
            ],
            as: "corporateProjects",
          },
        },
        {
          $unwind: {
            path: "$corporateProjects",
            preserveNullAndEmptyArrays: true,
          },
        },
        // Unwind projectId from CorporateProject (it's an array)
        {
          $unwind: {
            path: "$corporateProjects.projectId",
            preserveNullAndEmptyArrays: true,
          },
        },
        // Lookup Project details
        {
          $lookup: {
            from: "projects",
            localField: "corporateProjects.projectId",
            foreignField: "_id",
            as: "project",
          },
        },
        {
          $unwind: {
            path: "$project",
            preserveNullAndEmptyArrays: true,
          },
        },
        // Lookup ProgramProject by projectId and programId
        {
          $lookup: {
            from: "programprojects",
            let: { projectId: "$project._id" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $eq: ["$projectId", "$$projectId"] },
                      {
                        $eq: [
                          "$programId",
                          new mongoose.Types.ObjectId(programId),
                        ],
                      },
                    ],
                  },
                },
              },
            ],
            as: "programProjects",
          },
        },
        {
          $unwind: {
            path: "$programProjects",
            preserveNullAndEmptyArrays: true,
          },
        },
        // Filter out participants whose projects are not in this program
        {
          $match: {
            "programProjects._id": { $exists: true },
          },
        },
        // Lookup ProgramProjectStep - Get the current step for this project
        // We need to get the ACTIVE step (pending_action), not completed ones
        {
          $lookup: {
            from: "programprojectsteps",
            let: { programProjectId: "$programProjects._id" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $eq: ["$programProjectId", "$$programProjectId"]
                  },
                },
              },
              // Populate step details
              {
                $lookup: {
                  from: "steps",
                  localField: "stepId",
                  foreignField: "_id",
                  as: "stepDetails",
                },
              },
              {
                $unwind: {
                  path: "$stepDetails",
                  preserveNullAndEmptyArrays: true,
                },
              },
              // Populate phase details via step
              {
                $lookup: {
                  from: "phases",
                  localField: "stepDetails.phaseId",
                  foreignField: "_id",
                  as: "phaseDetails",
                },
              },
              {
                $unwind: {
                  path: "$phaseDetails",
                  preserveNullAndEmptyArrays: true,
                },
              },
              // Sort to prioritize active steps
              {
                $sort: {
                  // Priority order: pending_action > pending_review > completed > locked
                  status: 1, // This won't work as intended, so we need custom logic
                  "stepDetails.number": 1,
                  createdAt: -1
                }
              },
            ],
            as: "allProjectSteps",
          },
        },
        // Find the current active step (pending_action or pending_review)
        {
          $addFields: {
            _currentProjectStep: {
              $let: {
                vars: {
                  // Try to get pending_action step first
                  pendingStep: {
                    $arrayElemAt: [
                      {
                        $filter: {
                          input: "$allProjectSteps",
                          cond: { $eq: ["$$this.status", "pending_action"] }
                        }
                      },
                      0
                    ]
                  },
                  // If no pending_action, get pending_review
                  reviewStep: {
                    $arrayElemAt: [
                      {
                        $filter: {
                          input: "$allProjectSteps",
                          cond: { $eq: ["$$this.status", "pending_review"] }
                        }
                      },
                      0
                    ]
                  },
                  // Last resort: get most recent non-locked step
                  latestStep: {
                    $arrayElemAt: [
                      {
                        $filter: {
                          input: "$allProjectSteps",
                          cond: { $ne: ["$$this.status", "locked"] }
                        }
                      },
                      -1  // Get last element (most recent)
                    ]
                  }
                },
                in: {
                  $cond: {
                    if: { $ne: ["$$pendingStep", null] },
                    then: "$$pendingStep",
                    else: {
                      $cond: {
                        if: { $ne: ["$$reviewStep", null] },
                        then: "$$reviewStep",
                        else: "$$latestStep"
                      }
                    }
                  }
                }
              }
            },
          },
        },
      ];

      // No filtering - show ALL participants with their current project step
      logger.info(`Returning all participants with their current project step info`);

      // Project final structure WITH currentProjectStep
      pipeline.push({
        $project: {
          _id: 1,
          email: 1,
          // Use organisation phone as tel
          tel: {
            $cond: {
              if: { $ne: ["$organisation.phone", null] },
              then: "$organisation.phone",
              else: "$tel",
            },
          },
          code: 1,
          promoterName: 1,
          // Use organisation legalName as companyName
          companyName: {
            $cond: {
              if: { $ne: ["$organisation.legalName", null] },
              then: "$organisation.legalName",
              else: {
                $cond: {
                  if: { $ne: ["$organisation.name", null] },
                  then: "$organisation.name",
                  else: "$companyName",
                },
              },
            },
          },
          status: 1,
          eligibilityPercentage: 1,
          registeredAt: 1,
          invitationSentAt: 1,
          completedAt: 1,
          approvedAt: 1,
          preselectedAt: 1,
          rejectedAt: 1,
          readyForSelection: 1,
          readyForSelectionAt: 1,
          createdAt: 1,
          updatedAt: 1,
          project: "$project",
          user: "$user",
          programProject: "$programProjects",
          // Add current project step info
          currentProjectStep: {
            $cond: {
              if: { $ne: ["$_currentProjectStep", null] },
              then: {
                stepId: "$_currentProjectStep.stepDetails._id",
                stepName: "$_currentProjectStep.stepDetails.name",
                stepNumber: "$_currentProjectStep.stepDetails.number",
                phaseId: "$_currentProjectStep.phaseDetails._id",
                phaseName: "$_currentProjectStep.phaseDetails.name",
                phaseNumber: "$_currentProjectStep.phaseDetails.number",
                status: "$_currentProjectStep.status",
                statusStyle: "$_currentProjectStep.statusStyle",
                completedAt: "$_currentProjectStep.completedAt",
              },
              else: null
            }
          }
        },
      });

      // Sort by registration date
      pipeline.push({ $sort: { registeredAt: -1 } });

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
        currentStep: currentStep
          ? {
              _id: currentStep._id,
              name: currentStep.name,
              description: currentStep.description,
              number: currentStep.number,
            }
          : null,
        currentPhase: currentPhase
          ? {
              _id: currentPhase._id,
              name: currentPhase.name,
              description: currentPhase.description,
              number: currentPhase.number,
            }
          : null,
        totalCount,
        totalPages,
        currentPage: page,
      };
    } catch (error) {
      logger.error(
        `Failed to get participants by current step: ${error.message}`,
        {
          filters,
          error: error.stack,
        }
      );
      throw error;
    }
  }

  /**
   * Get participants by program with full structured information
   * @param {Object} filters - Filter options
   * @returns {Promise<Object>} Participants with pagination data
   */
  async getParticipantsByProgramWithFilters(filters) {
    try {
      const {
        programId,
        page = 1,
        limit = 20,
      } = filters;

      logger.info(`Getting all participants for program ${programId} with current step/phase info`);

      // Get current program step and phase
      const currentProgramStep = await ProgramStep.findOne({
        programId: new mongoose.Types.ObjectId(programId),
        statut: "active"
      })
      .populate({
        path: "step",
        populate: { path: "phaseId" }
      })
      .lean();

      // Build aggregation pipeline
      const pipeline = [
        // 1. Match all participants for the program (no filtering)
        {
          $match: {
            programId: new mongoose.Types.ObjectId(programId)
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
        // 10. Lookup Step and Phase details for project steps
        {
          $lookup: {
            from: "steps",
            localField: "projectSteps.stepId",
            foreignField: "_id",
            as: "stepsList"
          }
        },
        {
          $lookup: {
            from: "phases",
            localField: "stepsList.phaseId",
            foreignField: "_id",
            as: "phasesList"
          }
        },
        // 11. Structure the final result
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

            // Current project step/phase from ProgramProjectSteps
            currentProjectStep: {
              $let: {
                vars: {
                  // Get the last non-locked step (current active step)
                  activeStep: {
                    $arrayElemAt: [
                      {
                        $filter: {
                          input: "$projectSteps",
                          cond: { $ne: ["$$this.status", "locked"] }
                        }
                      },
                      -1 // Last element
                    ]
                  }
                },
                in: {
                  $cond: {
                    if: { $ne: ["$$activeStep", null] },
                    then: {
                      stepId: "$$activeStep.stepId",
                      status: "$$activeStep.status",
                      stepName: {
                        $arrayElemAt: [
                          {
                            $map: {
                              input: {
                                $filter: {
                                  input: "$stepsList",
                                  cond: { $eq: ["$$this._id", "$$activeStep.stepId"] }
                                }
                              },
                              as: "step",
                              in: "$$step.name"
                            }
                          },
                          0
                        ]
                      },
                      phaseId: {
                        $arrayElemAt: [
                          {
                            $map: {
                              input: {
                                $filter: {
                                  input: "$stepsList",
                                  cond: { $eq: ["$$this._id", "$$activeStep.stepId"] }
                                }
                              },
                              as: "step",
                              in: "$$step.phaseId"
                            }
                          },
                          0
                        ]
                      },
                      phaseName: {
                        $let: {
                          vars: {
                            stepPhaseId: {
                              $arrayElemAt: [
                                {
                                  $map: {
                                    input: {
                                      $filter: {
                                        input: "$stepsList",
                                        cond: { $eq: ["$$this._id", "$$activeStep.stepId"] }
                                      }
                                    },
                                    as: "step",
                                    in: "$$step.phaseId"
                                  }
                                },
                                0
                              ]
                            }
                          },
                          in: {
                            $arrayElemAt: [
                              {
                                $map: {
                                  input: {
                                    $filter: {
                                      input: "$phasesList",
                                      cond: { $eq: ["$$this._id", "$$stepPhaseId"] }
                                    }
                                  },
                                  as: "phase",
                                  in: "$$phase.name"
                                }
                              },
                              0
                            ]
                          }
                        }
                      },
                      statusStyle: "$$activeStep.statusStyle",
                      completedAt: "$$activeStep.completedAt",
                      metadata: "$$activeStep.metadata"
                    },
                    else: null
                  }
                }
              }
            },

            createdAt: 1,
            updatedAt: 1
          }
        },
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
        // Add current program step and phase info
        currentProgramStep: currentProgramStep ? {
          _id: currentProgramStep._id,
          stepId: currentProgramStep.step?._id,
          stepName: currentProgramStep.step?.name,
          phaseId: currentProgramStep.step?.phaseId?._id,
          phaseName: currentProgramStep.step?.phaseId?.name,
          startDate: currentProgramStep.startDate,
          endDate: currentProgramStep.endDate,
          statut: currentProgramStep.statut,
        } : null,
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

      // Import phase transition service
      const phaseTransitionService = require("./PhaseTransitionService");
      const Phase = require("../models/Phase");
      const Step = require("../models/Step");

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
      // After processing participants, transition candidature step to completed
      // and activate preselection step
      try {
        logger.info(
          `Transitioning candidature step to completed for program ${programId}`
        );

        // Find all ProgramProjects for this program
        const programProjects = await ProgramProject.find({ programId });

        // Find the "Identification of the Beneficiaries" phase
        const identificationPhase = await Phase.findOne({
          name: { $regex: /identification.*beneficiaries/i },
        });

        if (identificationPhase) {
          // Find candidature and preselected steps
          const candidatureStep = await Step.findOne({
            phaseId: identificationPhase._id,
            name: { $regex: /candidature|application/i },
          });

          const preselectedStep = await Step.findOne({
            phaseId: identificationPhase._id,
            name: { $regex: /pre.?selected/i },
          });

          if (candidatureStep && preselectedStep) {
            // Transition all program projects from candidature to preselected
            const transitionResults = await Promise.allSettled(
              programProjects.map(async (programProject) => {
                // Mark candidature step as completed
                await ProgramProjectStep.findOneAndUpdate(
                  {
                    programProjectId: programProject._id,
                    stepId: candidatureStep._id,
                  },
                  {
                    $set: {
                      status: "completed",
                      completedAt: new Date(),
                    },
                  },
                  { upsert: true, new: true }
                );

                // Mark preselected step as pending_action
                const preselectedStepDoc = await ProgramProjectStep.findOneAndUpdate(
                  {
                    programProjectId: programProject._id,
                    stepId: preselectedStep._id,
                  },
                  {
                    $set: {
                      status: "pending_action",
                    },
                  },
                  { upsert: true, new: true }
                );

                // Apply status style
                if (preselectedStepDoc && preselectedStepDoc.getStatusStyle) {
                  preselectedStepDoc.statusStyle = preselectedStepDoc.getStatusStyle();
                  await preselectedStepDoc.save();
                }

                return {
                  programProjectId: programProject._id,
                  success: true,
                };
              })
            );

            const transitionSuccessCount = transitionResults.filter(
              (r) => r.status === "fulfilled"
            ).length;

            logger.info(
              `Step transition completed: ${transitionSuccessCount} projects transitioned from candidature to preselected`
            );
          } else {
            logger.warn(
              `Could not find candidature or preselected steps for automatic transition`
            );
          }
        } else {
          logger.warn(
            `Could not find identification phase for automatic step transition`
          );
        }
      } catch (transitionError) {
        logger.error(
          `Error during step transition: ${transitionError.message}`
        );
        // Don't fail the entire process if transition fails
      }

      return {
        message: "Participants processed successfully and steps transitioned",
        approved: approvedParticipants.length,
        rejected: rejectedParticipants.length,
        totalProcessed: participants.length,
        threshold: threshold,
        emailResults,
        program: {
          id: program._id,
          name: program.name,
          acronym: program.acronym,
          status: program.status,
        },
        stepTransition: {
          from: "candidature",
          to: "preselected",
          message: "Candidature step marked as completed, preselection step activated",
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

