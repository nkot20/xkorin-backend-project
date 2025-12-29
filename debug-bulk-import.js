/**
 * Script de diagnostic pour vérifier l'état des étapes après bulk import
 * Usage: node debug-bulk-import.js <programProjectId>
 */

const mongoose = require("mongoose");
require("dotenv").config();

const ProgramProjectStep = require("./models/ProgramProjectStep");
const Step = require("./models/Step");
const Phase = require("./models/Phase");
const ProgramProject = require("./models/ProgramProject");

async function debugBulkImport(programProjectId) {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // 1. Get the ProgramProject
    const programProject = await ProgramProject.findById(programProjectId);
    if (!programProject) {
      console.error("❌ ProgramProject not found:", programProjectId);
      process.exit(1);
    }

    console.log("\n📊 ProgramProject Info:");
    console.log("- ID:", programProject._id);
    console.log("- Program ID:", programProject.programId);
    console.log("- Project ID:", programProject.projectId);

    // 2. Get all ProgramProjectSteps for this project
    const projectSteps = await ProgramProjectStep.find({
      programProjectId: programProject._id,
    })
      .populate({
        path: "stepId",
        populate: {
          path: "phaseId",
          model: "Phase",
        },
      })
      .sort({ createdAt: 1 });

    console.log("\n📋 ProgramProjectSteps:");
    console.log(`Found ${projectSteps.length} steps\n`);

    projectSteps.forEach((pps, index) => {
      const step = pps.stepId;
      const phase = step ? step.phaseId : null;

      console.log(`${index + 1}. Step: ${step ? step.name : "Unknown"}`);
      console.log(`   Phase: ${phase ? phase.name : "Unknown"}`);
      console.log(`   Status: ${pps.status}`);
      console.log(`   Created: ${pps.createdAt}`);
      if (pps.completedAt) {
        console.log(`   Completed: ${pps.completedAt}`);
      }
      console.log(
        `   Metadata:`,
        JSON.stringify(pps.metadata || {}, null, 2).replace(/\n/g, "\n   ")
      );
      console.log("");
    });

    // 3. Check which step should be current based on our logic
    console.log("\n🔍 Current Step Analysis:");

    // Find pending_action steps
    const pendingSteps = projectSteps.filter(
      (s) => s.status === "pending_action"
    );
    const completedSteps = projectSteps.filter((s) => s.status === "completed");
    const lockedSteps = projectSteps.filter((s) => s.status === "locked");

    console.log(`- Pending action: ${pendingSteps.length}`);
    console.log(`- Completed: ${completedSteps.length}`);
    console.log(`- Locked: ${lockedSteps.length}`);

    if (pendingSteps.length > 0) {
      console.log("\n✅ Pending action steps:");
      pendingSteps.forEach((s) => {
        console.log(
          `   - ${s.stepId.name} (Phase: ${s.stepId.phaseId.name})`
        );
      });
    } else {
      console.log("\n⚠️  No pending action steps found!");
    }

    if (completedSteps.length > 0) {
      console.log("\n✅ Completed steps:");
      completedSteps.forEach((s) => {
        console.log(
          `   - ${s.stepId.name} (Phase: ${s.stepId.phaseId.name})`
        );
      });
    }

    // 4. Check ProgramStep status
    const ProgramStep = require("./models/ProgramStep");
    const programSteps = await ProgramStep.find({
      programId: programProject.programId,
    })
      .populate("step")
      .sort({ startDate: 1 });

    console.log("\n📅 ProgramSteps (Program-level):");
    programSteps.forEach((ps) => {
      console.log(`- ${ps.step.name}: ${ps.statut}`);
      console.log(
        `  Dates: ${ps.startDate.toISOString()} → ${ps.endDate.toISOString()}`
      );
    });

    console.log("\n✅ Diagnosis complete!");
  } catch (error) {
    console.error("❌ Error:", error.message);
    console.error(error.stack);
  } finally {
    await mongoose.disconnect();
  }
}

// Get programProjectId from command line
const programProjectId = process.argv[2];

if (!programProjectId) {
  console.error("Usage: node debug-bulk-import.js <programProjectId>");
  console.error(
    "\nExample: node debug-bulk-import.js 695297a9dd86bfb4d282061f"
  );
  process.exit(1);
}

debugBulkImport(programProjectId);
