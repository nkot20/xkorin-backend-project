/**
 * Script to fix Candidature step status for approved participants
 * This script updates the ProgramProjectStep for "Candidature" to "completed"
 * when the Participant status is "approved"
 */

const mongoose = require("mongoose");
require("dotenv").config();

const ProgramProject = require("../models/ProgramProject");
const ProgramProjectStep = require("../models/ProgramProjectStep");
const Step = require("../models/Step");
const Participant = require("../models/Participant");
const logger = require("../logger");

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || process.env.DB_URI);
    console.log("✅ Connected to MongoDB");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
    process.exit(1);
  }
}

async function fixCandidatureStepStatus(programProjectId) {
  try {
    console.log(`\n=== Fixing Candidature Step for ProgramProject: ${programProjectId} ===\n`);

    // 1. Get ProgramProject
    const programProject = await ProgramProject.findById(programProjectId).lean();
    if (!programProject) {
      console.error("❌ ProgramProject not found!");
      return;
    }

    console.log("✅ ProgramProject found:");
    console.log(`   - Program ID: ${programProject.programId}`);
    console.log(`   - Project ID: ${programProject.projectId}`);

    // 2. Find the participant via the project path
    // Path: ProgramProject → projectId → CorporateProject → UserOrganisation → User → Participant
    const CorporateProject = require("../models/CorporateProject");
    const UserOrganisation = require("../models/UserOrganisation");
    const User = require("../models/User");

    // Find CorporateProject that contains this projectId
    const corporateProject = await CorporateProject.findOne({
      projectId: { $in: [programProject.projectId] }
    }).lean();

    if (!corporateProject) {
      console.error("❌ No CorporateProject found for this project!");
      return;
    }

    console.log(`\n✅ CorporateProject found: ${corporateProject._id}`);

    // Find UserOrganisation from CorporateProject
    const userOrganisationId = corporateProject.userOrganisationId[0]; // Get first userOrganisationId
    const userOrganisation = await UserOrganisation.findById(userOrganisationId).lean();

    if (!userOrganisation) {
      console.error("❌ No UserOrganisation found!");
      return;
    }

    console.log(`   - UserOrganisation found: ${userOrganisation._id}`);

    // Find User from UserOrganisation
    const user = await User.findById(userOrganisation.user_id).lean();

    if (!user) {
      console.error("❌ No User found!");
      return;
    }

    console.log(`   - User found: ${user.email}`);

    // Find Participant by email and programId
    const participant = await Participant.findOne({
      email: user.email,
      programId: programProject.programId
    }).lean();

    if (!participant) {
      console.error("❌ No participant found for this user and program!");
      return;
    }

    console.log(`\n✅ Participant found:`);
    console.log(`   - Email: ${participant.email}`);
    console.log(`   - Status: ${participant.status}`);

    // 3. Find the "Candidature" step
    const candidatureStep = await Step.findOne({
      name: { $regex: /^candidature$/i }
    });

    if (!candidatureStep) {
      console.error("❌ Candidature step not found!");
      return;
    }

    console.log(`\n✅ Candidature step found: ${candidatureStep.name} (${candidatureStep._id})`);

    // 4. Check current status of ProgramProjectStep
    const programProjectStep = await ProgramProjectStep.findOne({
      programProjectId: programProjectId,
      stepId: candidatureStep._id
    });

    if (!programProjectStep) {
      console.error("❌ ProgramProjectStep not found!");
      return;
    }

    console.log(`\n📋 Current ProgramProjectStep status: ${programProjectStep.status}`);

    // 5. Update if participant is approved but step is not completed
    if (participant.status === "approved" && programProjectStep.status !== "completed") {
      const updated = await ProgramProjectStep.findOneAndUpdate(
        {
          programProjectId: programProjectId,
          stepId: candidatureStep._id
        },
        {
          status: "completed",
          completedAt: new Date()
        },
        { new: true }
      );

      console.log(`\n✅ Updated ProgramProjectStep status to: ${updated.status}`);
      console.log(`   - Completed at: ${updated.completedAt}`);
    } else if (programProjectStep.status === "completed") {
      console.log(`\n✓ ProgramProjectStep already completed, no update needed`);
    } else {
      console.log(`\n⚠️  Participant status is "${participant.status}", not "approved". Skipping update.`);
    }

  } catch (error) {
    console.error("❌ Error:", error);
    throw error;
  }
}

// Run the script
if (require.main === module) {
  const programProjectId = process.argv[2];

  if (!programProjectId) {
    console.error("Usage: node scripts/fixCandidatureStepStatus.js <programProjectId>");
    process.exit(1);
  }

  (async () => {
    try {
      await connectDB();
      await fixCandidatureStepStatus(programProjectId);
      await mongoose.connection.close();
      console.log("\n✅ Database connection closed");
      process.exit(0);
    } catch (error) {
      console.error("Script failed:", error);
      process.exit(1);
    }
  })();
}

module.exports = fixCandidatureStepStatus;
