/**
 * Debug script to check ProgramProjectStep status
 */

const mongoose = require("mongoose");
require("dotenv").config();

const ProgramProject = require("../models/ProgramProject");
const ProgramProjectStep = require("../models/ProgramProjectStep");
const Step = require("../models/Step");

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || process.env.DB_URI);
    console.log("✅ Connected to MongoDB");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
    process.exit(1);
  }
}

async function debugProgramProjectSteps(programProjectId) {
  try {
    console.log(`\n=== Debugging ProgramProject: ${programProjectId} ===\n`);

    // 1. Get ProgramProject
    const programProject = await ProgramProject.findById(programProjectId).lean();
    if (!programProject) {
      console.error("❌ ProgramProject not found!");
      return;
    }

    console.log("✅ ProgramProject found:");
    console.log(`   - Program ID: ${programProject.programId}`);
    console.log(`   - Project ID: ${programProject.projectId}`);
    console.log(`   - Initial Index: ${programProject.initialIndex ? programProject.initialIndex.score : 'N/A'}`);

    // 2. Get all ProgramProjectSteps
    const programProjectSteps = await ProgramProjectStep.find({
      programProjectId: programProjectId
    })
      .populate('stepId')
      .lean();

    console.log(`\n📋 Found ${programProjectSteps.length} ProgramProjectSteps:`);

    if (programProjectSteps.length === 0) {
      console.warn("⚠️  No ProgramProjectSteps found! User needs to have steps created.");
    }

    for (const pps of programProjectSteps) {
      console.log(`\n   Step: ${pps.stepId?.name || 'Unknown'}`);
      console.log(`   - Status: ${pps.status}`);
      console.log(`   - Step ID: ${pps.stepId?._id}`);
      console.log(`   - Created: ${pps.createdAt}`);
      console.log(`   - Updated: ${pps.updatedAt}`);
      if (pps.completedAt) {
        console.log(`   - Completed: ${pps.completedAt}`);
      }
    }

    // 3. Get Steps with actionsByStatus
    console.log(`\n\n=== Checking Steps with Actions ===\n`);

    const steps = await Step.find({
      phaseId: { $exists: true }
    }).lean();

    for (const step of steps) {
      if (step.actionsByStatus && Object.keys(step.actionsByStatus).length > 0) {
        console.log(`\n📌 Step: ${step.name}`);
        console.log(`   - Step ID: ${step._id}`);
        console.log(`   - Actions by Status:`);

        const actionsObj = step.actionsByStatus instanceof Map
          ? Object.fromEntries(step.actionsByStatus)
          : step.actionsByStatus;

        for (const [status, actionIds] of Object.entries(actionsObj)) {
          console.log(`     - ${status}: ${actionIds.length} action(s)`);
        }
      }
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
    console.error("Usage: node scripts/debugProgramProjectSteps.js <programProjectId>");
    process.exit(1);
  }

  (async () => {
    try {
      await connectDB();
      await debugProgramProjectSteps(programProjectId);
      await mongoose.connection.close();
      console.log("\n✅ Database connection closed");
      process.exit(0);
    } catch (error) {
      console.error("Script failed:", error);
      process.exit(1);
    }
  })();
}

module.exports = debugProgramProjectSteps;
