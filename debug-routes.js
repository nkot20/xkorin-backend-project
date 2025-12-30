#!/usr/bin/env node

/**
 * Script de débogage des routes
 * Usage: node debug-routes.js
 */

console.log("\n🔍 Debugging Routes...\n");

try {
  // Charger l'application
  const app = require("./app");

  console.log("✅ App loaded successfully\n");

  // Fonction pour lister les routes
  function listRoutes(stack, basePath = "") {
    const routes = [];

    stack.forEach((layer) => {
      if (layer.route) {
        // Route directe
        const methods = Object.keys(layer.route.methods)
          .join(", ")
          .toUpperCase();
        const path = basePath + layer.route.path;
        routes.push({ methods, path, type: "route" });
      } else if (layer.name === "router" && layer.handle.stack) {
        // Sous-routeur
        let path = basePath;

        // Extraire le chemin du regex
        const regexpStr = layer.regexp.toString();
        if (regexpStr.includes("xkorin")) {
          path = basePath + "/xkorin/api/v1";
        } else if (regexpStr.includes("back-office")) {
          path = basePath + "/back-office";
        } else if (regexpStr.includes("front-office")) {
          path = basePath + "/front-office";
        } else if (regexpStr.includes("auth")) {
          path = basePath + "/auth";
        }

        // Récursion
        const subRoutes = listRoutes(layer.handle.stack, path);
        routes.push(...subRoutes);
      }
    });

    return routes;
  }

  const routes = listRoutes(app._router.stack);

  // Filtrer et afficher les routes auth
  console.log("========== AUTH ROUTES ==========");
  const authRoutes = routes.filter((r) => r.path.includes("/auth"));

  if (authRoutes.length === 0) {
    console.log("❌ Aucune route auth trouvée!\n");
  } else {
    authRoutes.forEach((route) => {
      console.log(`  ${route.methods.padEnd(10)} ${route.path}`);
    });
    console.log("");
  }

  // Afficher les routes back-office
  console.log("========== BACK-OFFICE ROUTES (sample) ==========");
  const backOfficeRoutes = routes
    .filter((r) => r.path.includes("/back-office"))
    .slice(0, 5);
  backOfficeRoutes.forEach((route) => {
    console.log(`  ${route.methods.padEnd(10)} ${route.path}`);
  });

  console.log("\n========== SUMMARY ==========");
  console.log(`Total routes: ${routes.length}`);
  console.log(`Auth routes: ${authRoutes.length}`);
  console.log(
    `Back-office routes: ${
      routes.filter((r) => r.path.includes("/back-office")).length
    }`
  );
  console.log(
    `Front-office routes: ${
      routes.filter((r) => r.path.includes("/front-office")).length
    }`
  );
  console.log("\n✅ Debug completed\n");
} catch (error) {
  console.error("❌ Error loading app:", error.message);
  console.error("\nStack trace:");
  console.error(error.stack);
  process.exit(1);
}
