#!/usr/bin/env node

/**
 * Exemple d'utilisation du système ProgramProjectStep
 * Ce script démontre comment utiliser le nouveau système de suivi des étapes
 */

const mongoose = require("mongoose");
const ProgramProjectStepService = require("../services/ProgramProjectStepService");
const ProgramProjectStep = require("../models/ProgramProjectStep");
const Action = require("../models/Action");

// Configuration MongoDB (à adapter selon votre environnement)
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/xkorin";

async function demonstrateStepSystem() {
  try {
    // Connexion à MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connexion à MongoDB établie");

    // IDs d'exemple (remplacez par des IDs réels de votre base)
    const programProjectId = new mongoose.Types.ObjectId();
    const programId = new mongoose.Types.ObjectId();

    console.log("\n🚀 Démonstration du système ProgramProjectStep");
    console.log("===============================================\n");

    // 1. Initialisation des étapes pour un projet
    console.log("1. 📝 Initialisation des étapes pour le projet...");
    try {
      const initializedSteps =
        await ProgramProjectStepService.initializeStepsForProject(
          programProjectId,
          programId
        );
      console.log(`   ✅ ${initializedSteps.length} étapes initialisées`);
    } catch (error) {
      console.log(`   ⚠️  Erreur d'initialisation: ${error.message}`);
      console.log(
        "   (Normal si les étapes n'existent pas encore dans la base)"
      );
    }

    // 2. Simulation d'une candidature
    console.log("\n2. 📋 Simulation d'une candidature soumise...");
    const candidatureData = {
      candidatureData: {
        companyName: "Entreprise Test",
        projectDescription: "Description du projet test",
      },
      submittedBy: new mongoose.Types.ObjectId(),
      submittedAt: new Date(),
    };

    const candidatureSteps = await ProgramProjectStepService.updateStepStatus(
      programProjectId,
      "CANDIDATURE_SUBMITTED",
      candidatureData
    );
    console.log(
      `   ✅ ${candidatureSteps.length} étapes mises à jour après candidature`
    );

    // 3. Simulation d'une évaluation terminée
    console.log("\n3. 📊 Simulation d'une évaluation terminée...");
    const evaluationData = {
      globalIndex: 85.5,
      category: "Excellent",
      examId: new mongoose.Types.ObjectId(),
      evaluationCompletedAt: new Date(),
    };

    const evaluationSteps = await ProgramProjectStepService.updateStepStatus(
      programProjectId,
      "EVALUATION_COMPLETED",
      evaluationData
    );
    console.log(
      `   ✅ ${evaluationSteps.length} étapes mises à jour après évaluation`
    );

    // 4. Simulation de soumission des besoins
    console.log("\n4. 💰 Simulation de soumission des besoins...");
    const resourcesData = {
      resourcesData: {
        materialItems: [
          {
            name: "Ordinateurs",
            quantity: 5,
            priceRangeId: new mongoose.Types.ObjectId(),
          },
        ],
        financialItems: [{ description: "Formation personnel", price: 5000 }],
      },
      submittedAt: new Date(),
    };

    const resourceSteps = await ProgramProjectStepService.updateStepStatus(
      programProjectId,
      "RESOURCES_SUBMITTED",
      resourcesData
    );
    console.log(
      `   ✅ ${resourceSteps.length} étapes mises à jour après soumission des besoins`
    );

    // 5. Simulation d'approbation par un admin
    console.log("\n5. ✅ Simulation d'approbation par un administrateur...");
    const approvalData = {
      stepName: "Application",
      juryDate: "25/09/2025",
      adminId: new mongoose.Types.ObjectId(),
    };

    const approvalSteps = await ProgramProjectStepService.updateStepStatus(
      programProjectId,
      "ADMIN_APPROVAL",
      approvalData
    );
    console.log(
      `   ✅ ${approvalSteps.length} étapes mises à jour après approbation`
    );

    // 6. Récupération du dashboard
    console.log("\n6. 📊 Récupération du dashboard du projet...");
    try {
      const projectSteps = await ProgramProjectStepService.getProjectSteps(
        programProjectId
      );

      console.log("   📋 État des étapes:");
      projectSteps.forEach((step, index) => {
        const statusEmoji =
          {
            locked: "🔒",
            pending_action: "⏳",
            pending_review: "👀",
            completed: "✅",
            rejected: "❌",
          }[step.status] || "❓";

        console.log(
          `      ${index + 1}. ${statusEmoji} ${step.stepName}: ${step.status}`
        );
        if (step.actions && step.actions.length > 0) {
          console.log(`         Actions: ${step.actions.length} disponibles`);
        }
        if (step.metadata) {
          console.log(
            `         Métadonnées: ${Object.keys(step.metadata).length} champs`
          );
        }
      });
    } catch (error) {
      console.log(`   ⚠️  Erreur lors de la récupération: ${error.message}`);
    }

    console.log("\n🎉 Démonstration terminée avec succès !");
    console.log("\n📝 Points clés du système:");
    console.log(
      "   • Les statuts sont automatiquement mis à jour lors des actions"
    );
    console.log("   • Les actions sont générées dynamiquement selon l'étape");
    console.log(
      "   • Le système suit le flux complet du projet dans le programme"
    );
    console.log(
      "   • Les styles UI sont automatiquement appliqués selon le statut"
    );

    console.log("\n🔗 Endpoints API disponibles:");
    console.log(
      "   GET  /front-office/program-project-step/dashboard/:programProjectId"
    );
    console.log(
      "   GET  /front-office/program-project-step/project-steps/:programProjectId"
    );
    console.log("   POST /front-office/program-project-step/initialize");
    console.log(
      "   PUT  /front-office/program-project-step/approve/:programProjectId"
    );
    console.log(
      "   PUT  /front-office/program-project-step/reject/:programProjectId"
    );
  } catch (error) {
    console.error("❌ Erreur lors de la démonstration:", error.message);
  } finally {
    // Fermeture de la connexion MongoDB
    await mongoose.disconnect();
    console.log("\n🔌 Connexion MongoDB fermée");
  }
}

// Exécution de la démonstration si le script est appelé directement
if (require.main === module) {
  demonstrateStepSystem()
    .then(() => {
      console.log("\n✨ Démonstration terminée");
      process.exit(0);
    })
    .catch((error) => {
      console.error("\n💥 Erreur fatale:", error);
      process.exit(1);
    });
}

module.exports = { demonstrateStepSystem };
