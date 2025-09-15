const Program = require("../models/Program");
const Participant = require("../models/Participant");
const ProgramStep = require("../models/ProgramStep");
const Step = require("../models/Step");
const Phase = require("../models/Phase");
const User = require("../models/User");
const Usager = require("../models/Usager");
const Project = require("../models/Project");
const ProgramProject = require("../models/ProgramProject");
const ActivitySector = require("../models/ActivitySector");
const { ParticipantStatus } = require("../utils/enum");

class ProgramStatsRepository {
  async findProgramById(programId) {
    return await Program.findById(programId).populate("currency");
  }

  async countApplicationsReceived(programId) {
    return await Participant.countDocuments({ programId });
  }

  async countApprovedApplications(programId) {
    return await Participant.countDocuments({
      programId,
      status: ParticipantStatus.APPROVED,
    });
  }

  async findProgramStepsWithPhases(programId) {
    return await ProgramStep.find({ programId }).populate({
      path: "step",
      populate: {
        path: "phaseId",
        model: "Phase",
      },
    });
  }

  async findFirstPhase() {
    return await Phase.findOne({}).sort({ number: 1 });
  }

  async getParticipantsDemographics(programId) {
    return await Participant.aggregate([
      {
        $match: { programId: require("mongoose").Types.ObjectId(programId) },
      },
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
      {
        $lookup: {
          from: "userorganizations",
          localField: "user._id",
          foreignField: "user_id",
          as: "userOrganization",
        },
      },
      {
        $unwind: {
          path: "$userOrganization",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "organizations",
          localField: "userOrganization.organisation_id",
          foreignField: "_id",
          as: "organization",
        },
      },
      {
        $unwind: {
          path: "$organization",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          email: 1,
          eligibilityPercentage: 1,
          status: 1,
          // Utiliser les données du modèle User directement
          gender: "$user.gender",
          // Calculer l'âge à partir de createdAt du user si pas de birthdate spécifique
          birthdate: "$user.createdAt", // Peut être remplacé par un champ birthdate si ajouté au modèle User
          // Informations organisation
          organizationName: "$organization.legalName",
          userFunction: "$userOrganization.function",
          userRole: "$userOrganization.role",
        },
      },
    ]);
  }

  async getParticipantsWithEligibility(programId) {
    return await Participant.find({ programId }).select(
      "eligibilityPercentage status"
    );
  }

  async getParticipantsForGenderDistribution(programId) {
    return await Participant.find({ programId }).select("email");
  }

  async findUserByEmail(email) {
    return await User.findOne({ email }).select("gender");
  }

  async getProjectsByActivitySector(programId) {
    return await ProgramProject.aggregate([
      {
        $match: {
          programId: require("mongoose").Types.ObjectId(programId),
        },
      },
      {
        $lookup: {
          from: "projects",
          localField: "projectId",
          foreignField: "_id",
          as: "project",
        },
      },
      {
        $unwind: "$project",
      },
      {
        $lookup: {
          from: "activitysectors",
          localField: "project.activitySector",
          foreignField: "_id",
          as: "activitySector",
        },
      },
      {
        $unwind: "$activitySector",
      },
      {
        $group: {
          _id: "$project.activitySector",
          sectorTitle: { $first: "$activitySector.ACTIVITY_SECTOR.Title" },
          count: { $sum: 1 },
          projects: {
            $push: {
              id: "$project._id",
              title: "$project.title",
            },
          },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);
  }

  async getAllActivitySectors() {
    return await ActivitySector.find({}).select("ACTIVITY_SECTOR.Title");
  }
}

module.exports = new ProgramStatsRepository();
