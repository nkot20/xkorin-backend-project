const mongoose = require("mongoose");
const programSetupService = require("./services/ProgramSetupService");

// Configuration MongoDB
const MONGODB_URI =
  "mongodb://xkorinUser:xkorinm4m2024@185.98.139.202/xkorin?authSource=admin";

async function testProgramCreation() {
  try {
    console.log("🔗 Connexion à MongoDB...");
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connecté à MongoDB");

    // Données de test
    const programData = {
      step1: {
        name: "Programme Test",
        description: "Description du programme",
        category: "Training", // Valide: "Financing", "Training", "Support"
        aim: "Support", // Valide: "Financing", "Grant", "Support"
        organizationId: "68bfb61055907c9a04ff4679",
        currency: "68beb7fe3f1813aee694c104",
        totalAmountAllocated: 50000,
        participantCount: 100,
        location: {
          country: "Cameroon",
          region: "Centre",
          city: "Yaoundé",
        },
      },
      step2: {
        stakeholders: [
          {
            role: "coordinator", // Valide: "coordinator", "participant", "evaluator", "admin"
            name: "Partner Organization",
            email: "partner@example.com",
            phone: "+237123456789",
          },
        ],
      },
      step3: {
        applicantType: "naturalPerson",
        criteria: [
          {
            fieldName: "dateOfBirth",
            operator: "<=",
            value: "2008-01-01",
            description: "Age must be 16 or older",
          },
        ],
      },
      step4: {
        criteria: [
          {
            title: "Academic Performance",
            description: "Evaluate academic achievements",
            optionId: "667813eb4333d59588d42d08",
          },
        ],
      },
      step5: {
        phases: [
          {
            name: "Phase 1",
            description: "Initial phase",
            steps: [
              {
                name: "Step 1",
                description: "First step",
                startDate: "2024-01-15",
                endDate: "2024-01-30",
                duration: 15,
              },
            ],
          },
        ],
      },
    };

    const user = { _id: "679917d59a6df9f8e491f65c" };
    const logoFile = null; // Pas de logo pour ce test

    console.log("🚀 Création du programme...");
    const result = await programSetupService.createCompleteProgram(
      programData,
      logoFile,
      user
    );

    console.log("✅ Programme créé avec succès !");
    console.log("📊 Résultat:", JSON.stringify(result, null, 2));
  } catch (error) {
    console.error("❌ Erreur:", error.message);
    console.error("Stack:", error.stack);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Déconnecté de MongoDB");
  }
}

// Exécuter le test
testProgramCreation();
