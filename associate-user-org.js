const mongoose = require("mongoose");

// Configuration MongoDB
const MONGODB_URI =
  "mongodb://xkorinUser:xkorinm4m2024@185.98.139.202/xkorin?authSource=admin";

// Variables
const KEYCLOAK_ID = "7007aab3-79df-4347-bd80-fe36071f0bd3";
const ORG_ID = "68bfb61055907c9a04ff4679";

async function associateUserToOrganization() {
  try {
    console.log("🔗 Connexion à MongoDB...");
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connecté à MongoDB");

    // Import des modèles
    const User = require("./models/User");
    const UserOrganisation = require("./models/UserOrganisation");

    console.log("🔍 Recherche de l'utilisateur...");
    const user = await User.findOne({ keycloakId: KEYCLOAK_ID });

    if (!user) {
      console.log("❌ Utilisateur non trouvé avec keycloakId:", KEYCLOAK_ID);
      return;
    }

    console.log("✅ Utilisateur trouvé:");
    console.log("  - ID:", user._id);
    console.log("  - Email:", user.email);
    console.log("  - Name:", user.name);

    // Vérifier si l'association existe déjà
    const existing = await UserOrganisation.findOne({
      user_id: user._id,
      organisation_id: ORG_ID,
    });

    if (existing) {
      console.log("⚠️  Association déjà existante:");
      console.log("  - ID:", existing._id);
      console.log("  - Role:", existing.role);
      console.log("  - Status:", existing.status);
    } else {
      // Créer l'association
      const userOrg = new UserOrganisation({
        user_id: user._id,
        organisation_id: ORG_ID,
        function: "Program Creator",
        role: "admin",
        status: "active",
      });

      const result = await userOrg.save();
      console.log("✅ Association créée avec succès:");
      console.log("  - Association ID:", result._id);
      console.log("  - User ID:", user._id);
      console.log("  - Organization ID:", ORG_ID);
    }

    console.log("");
    console.log("🎯 Prêt pour créer des programmes!");
  } catch (error) {
    console.error("❌ Erreur:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Déconnecté de MongoDB");
  }
}

// Exécuter le script
associateUserToOrganization();
