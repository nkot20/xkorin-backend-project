const express = require("express");
const multer = require("multer");
const programSetupController = require("./controllers/program-setup.controller");

const app = express();
const upload = multer({ dest: "uploads/" });

// Middleware pour parser JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Route de test sans authentification
app.post(
  "/test-create-program",
  upload.single("logoProgram"),
  async (req, res) => {
    try {
      // Simuler un utilisateur authentifié
      req.user = { _id: "679917d59a6df9f8e491f65c" };

      // Appeler le contrôleur
      await programSetupController.createCompleteProgram(req, res);
    } catch (error) {
      console.error("Erreur dans le test:", error);
      res.status(500).json({
        success: false,
        message: "Erreur interne du serveur",
        error: error.message,
      });
    }
  }
);

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`🚀 Serveur de test démarré sur le port ${PORT}`);
  console.log(
    `📝 Testez avec: curl -X POST http://localhost:${PORT}/test-create-program`
  );
});
