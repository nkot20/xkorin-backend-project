const mongoose = require("mongoose");
const logger = require("../logger");

// Import des modèles
const Participant = require("../models/Participant");
const ProgramProject = require("../models/ProgramProject");
const Project = require("../models/Project");

// URL de la base de données MongoDB (à remplacer par votre URL)
const DATABASE_URL =
  process.env.DATABASE_URL || "mongodb://localhost:27017/xkorin";

/**
 * Script de migration pour transférer formData de Participant vers ProgramProject
 * Ce script doit être exécuté une seule fois après la modification des modèles
 */
async function migrateFormData() {
  try {
    // Connexion à la base de données
    await mongoose.connect(DATABASE_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log("✅ Connexion à la base de données établie");

    // Étape 1: Trouver tous les participants avec formData
    const participantsWithFormData = await Participant.find({
      formData: { $exists: true, $ne: {} },
    }).populate("programId");

    console.log(
      `📋 Trouvé ${participantsWithFormData.length} participants avec formData`
    );

    let migrated = 0;
    let errors = 0;

    // Étape 2: Pour chaque participant, trouver le ProgramProject correspondant
    for (const participant of participantsWithFormData) {
      try {
        // Trouver tous les projets associés à cet utilisateur via email/téléphone
        const projects = await Project.find({
          $or: [
            { "usager.email": participant.email },
            { "usager.mobile_no": participant.tel },
          ],
        });

        if (projects.length === 0) {
          console.log(
            `⚠️  Aucun projet trouvé pour le participant ${participant.email}`
          );
          continue;
        }

        // Étape 3: Trouver le ProgramProject correspondant
        for (const project of projects) {
          const programProject = await ProgramProject.findOne({
            programId: participant.programId._id,
            projectId: project._id,
          });

          if (programProject) {
            // Étape 4: Transférer formData vers ProgramProject s'il n'en a pas déjà
            if (
              !programProject.formData ||
              Object.keys(programProject.formData).length === 0
            ) {
              programProject.formData = participant.formData;
              await programProject.save();

              console.log(
                `✅ FormData migré pour le participant ${participant.email} vers ProgramProject ${programProject._id}`
              );
              migrated++;
            } else {
              console.log(
                `ℹ️  ProgramProject ${programProject._id} a déjà formData, ignoré`
              );
            }
            break; // Sortir de la boucle des projets une fois trouvé
          }
        }
      } catch (error) {
        console.error(
          `❌ Erreur lors de la migration pour le participant ${participant._id}:`,
          error.message
        );
        errors++;
      }
    }

    console.log("\n📊 Résumé de la migration:");
    console.log(`✅ Participants migrés avec succès: ${migrated}`);
    console.log(`❌ Erreurs rencontrées: ${errors}`);
    console.log(
      `📋 Total participants traités: ${participantsWithFormData.length}`
    );

    // Étape 5: Optionnel - Supprimer formData des participants (à décommenter si souhaité)
    /*
    console.log("\n🧹 Nettoyage des anciens formData dans Participant...");
    const cleanupResult = await Participant.updateMany(
      { formData: { $exists: true } },
      { $unset: { formData: 1 } }
    );
    console.log(`✅ ${cleanupResult.modifiedCount} participants nettoyés`);
    */

    console.log("\n✅ Migration terminée avec succès!");
  } catch (error) {
    console.error("❌ Erreur lors de la migration:", error);
    process.exit(1);
  } finally {
    // Fermer la connexion
    await mongoose.connection.close();
    console.log("🔐 Connexion à la base de données fermée");
  }
}

// Exécuter le script si appelé directement
if (require.main === module) {
  migrateFormData()
    .then(() => {
      console.log("🎉 Script de migration terminé");
      process.exit(0);
    })
    .catch((error) => {
      console.error("💥 Échec de la migration:", error);
      process.exit(1);
    });
}

module.exports = migrateFormData;
