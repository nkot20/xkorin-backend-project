/**
 * Script de test pour générer des certificats avec des données statiques
 * Usage: node test-generate-certificates.js
 */

const fs = require("fs");
const path = require("path");
const mustache = require("mustache");
const puppeteer = require("puppeteer");
const QRCode = require("qrcode");
const Helper = require("./common/Helper");
const { Marginal_Category } = require("./utils/enum");

// Fonction pour déterminer la catégorie d'une empreinte basée sur le score
const determineImprintCategory = (score) => {
  let left = 0;
  let right = Marginal_Category.length - 1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (score < Marginal_Category[mid].threshold) {
      right = mid - 1;
    } else {
      left = mid + 1;
    }
  }

  if (right < 0) {
    return Marginal_Category[0].name;
  }

  return Marginal_Category[right].name;
};

// Fonction pour déterminer la catégorie O-rating pour l'indice global
const determineGlobalIndexCategory = (score, lang = "en") => {
  const ranges = [
    {
      min: 5641,
      max: 6080,
      name: "O-∞",
      description: {
        fr: "Niveau d'exemplarité totale. Alliance éthique entre bailleurs et bénéficiaires.",
        en: "Level of Total Exemplarity. Ethical alliance between funders and beneficiaries.",
      },
    },
    {
      min: 5201,
      max: 5640,
      name: "O-E",
      description: {
        fr: "Modèle de confiance intégrée. Xkorin devient catalyseur d'écosystèmes.",
        en: "Integrated Confidence Model. Xkorin becomes an ecosystem catalyst.",
      },
    },
    {
      min: 4801,
      max: 5200,
      name: "O-S",
      description: {
        fr: "Leadership inclusif et responsabilité sociale.",
        en: "Inclusive Leadership and Social Responsibility.",
      },
    },
    {
      min: 4501,
      max: 4800,
      name: "O-AAA+",
      description: {
        fr: "Performance durable. Les résultats sont audités, vérifiables et socialement partagés.",
        en: "Sustainable Performance. Results are audited, verifiable, and socially shared.",
      },
    },
    {
      min: 4201,
      max: 4500,
      name: "O-AAA",
      description: {
        fr: "Confiance optimale. Gouvernance digitale, conformité totale.",
        en: "Optimal Confidence. Digital governance, full compliance.",
      },
    },
    {
      min: 3901,
      max: 4200,
      name: "O-AAA-",
      description: {
        fr: "Excellence technique et éthique.",
        en: "Technical and Ethical Excellence.",
      },
    },
    {
      min: 3601,
      max: 3900,
      name: "O-AA+",
      description: {
        fr: "Sécurité des flux et transparence des opérations.",
        en: "Flow Security and Operational Transparency.",
      },
    },
    {
      min: 3301,
      max: 3600,
      name: "O-AA",
      description: {
        fr: "Confiance forte. Les porteurs de projets sont considérés comme partenaires durables.",
        en: "Strong Confidence. Project leaders are considered sustainable partners.",
      },
    },
    {
      min: 3001,
      max: 3300,
      name: "O-AA-",
      description: {
        fr: "Alignement stratégique avec les ODD.",
        en: "Strategic Alignment with SDGs.",
      },
    },
    {
      min: 2801,
      max: 3000,
      name: "O-A+",
      description: {
        fr: "Maturité confirmée. Impacts mesurables.",
        en: "Confirmed Maturity. Measurable impacts.",
      },
    },
    {
      min: 2601,
      max: 2800,
      name: "O-A",
      description: {
        fr: "Niveau de fiabilité reconnu.",
        en: "Recognized Reliability Level.",
      },
    },
    {
      min: 2401,
      max: 2600,
      name: "O-A-",
      description: {
        fr: "Solide intégration des processus.",
        en: "Solid Process Integration.",
      },
    },
    {
      min: 2201,
      max: 2400,
      name: "O-BBB+",
      description: {
        fr: "Gouvernance participative.",
        en: "Participatory Governance.",
      },
    },
    {
      min: 2001,
      max: 2200,
      name: "O-BBB",
      description: {
        fr: "Risque maîtrisé.",
        en: "Risk Controlled.",
      },
    },
    {
      min: 1801,
      max: 2000,
      name: "O-BBB-",
      description: {
        fr: "Niveau de confiance intermédiaire.",
        en: "Intermediate Confidence Level.",
      },
    },
    {
      min: 1621,
      max: 1800,
      name: "O-BB+",
      description: {
        fr: "Cohérence interne atteinte.",
        en: "Internal Consistency Achieved.",
      },
    },
    {
      min: 1441,
      max: 1620,
      name: "O-BB",
      description: {
        fr: "Maturité opérationnelle croissante.",
        en: "Increasing Operational Maturity.",
      },
    },
    {
      min: 1261,
      max: 1440,
      name: "O-BB-",
      description: {
        fr: "Efforts de structuration visibles.",
        en: "Visible Structuring Efforts.",
      },
    },
    {
      min: 1081,
      max: 1260,
      name: "O-B+",
      description: {
        fr: "Données partiellement fiables.",
        en: "Partially Reliable Data.",
      },
    },
    {
      min: 901,
      max: 1080,
      name: "O-B",
      description: {
        fr: "Stabilisation des données.",
        en: "Data Stabilization.",
      },
    },
    {
      min: 721,
      max: 900,
      name: "O-B-",
      description: {
        fr: "Risque en amélioration.",
        en: "Risk Improving.",
      },
    },
    {
      min: 601,
      max: 720,
      name: "O-C",
      description: {
        fr: "Phase de reconstruction.",
        en: "Reconstruction Phase.",
      },
    },
    {
      min: 481,
      max: 600,
      name: "O-CC",
      description: {
        fr: "Risque social et financier majeur.",
        en: "Major Social and Financial Risk.",
      },
    },
    {
      min: 241,
      max: 480,
      name: "O-CD",
      description: {
        fr: "Défaillance critique.",
        en: "Critical Failure.",
      },
    },
    {
      min: 0,
      max: 240,
      name: "O-D",
      description: {
        fr: "Défaut total.",
        en: "Total Default.",
      },
    },
  ];

  for (const r of ranges) {
    if (score >= r.min && score <= r.max) {
      const description = r.description[lang] || r.description.en || "";
      return { name: r.name || "", description };
    }
  }

  return { name: "", description: "" };
};

// Données statiques pour les tests
const TEST_DATA = {
  // Signataires
  coordinator: {
    name: "Nancy",
    title: "Coordinatrice",
  },
  technicalReferent: {
    name: "Marie-Ange",
    title: "Référente Technique",
  },
  // Programme et projet
  program: {
    name: "World University Service of Canada (WUSC)",
  },
  project: {
    name: "NextStep Women – From Skills to Opportunity",
  },
  // Participant
  recipient: {
    name: "Marie Angeline",
  },
  // Données pour le certificat d'empreinte (on prend la première empreinte comme exemple)
  imprint: {
    id: "663a05d5c986d59858066ea9",
    slug: "vulnerability",
    name: {
      fr: "Vulnérabilité",
      en: "Vulnerability",
    },
    type: "vulnerability",
    description: {
      fr: "Mesure la capacité de résilience d'un individu, d'un groupe ou d'une organisation face aux chocs\n(crise, pauvreté, précarité, discrimination, instabilité).",
      en: "Measures the resilience capacity of an individual, group, or organization when faced with shocks\n(crisis, poverty, precariousness, discrimination, instability).",
    },
    score: 1250, // Score sur 1520 (max 1216 pour Ultimate)
    color: "#1D4ED8",
  },
  // Données pour le certificat d'indice (toutes les empreintes)
  index: {
    globalIndex: 4950, // Sur 6080 (score total - sera utilisé pour calculer la catégorie O-rating automatiquement)
    imprints: [
      {
        id: "663a05d5c986d59858066ea9",
        name: { fr: "Vulnérabilité", en: "Vulnerability" },
        slug: "vulnerability",
        score: 1250,
        maxScore: 1520,
        color: "#1D4ED8",
      },
      {
        id: "688c8f347e77d79a8d818e18",
        name: { fr: "Empreinte de Formation", en: "Training Imprint" },
        slug: "training",
        score: 1180,
        maxScore: 1520,
        color: "#432678",
      },
      {
        id: "68e98ba0fc91a5559a9b50a3",
        name: { fr: "Entrepreneuriale", en: "Entrepreneurial" },
        slug: "entrepreneurial",
        score: 1320,
        maxScore: 1520,
        color: "#1d1d20",
      },
      {
        id: "68e991eafc91a503340c919d",
        name: { fr: "Modernisation", en: "Modernization" },
        slug: "modernization",
        score: 1200,
        maxScore: 1520,
        color: "#daa40e",
      },
    ],
  },
};

// Fonction pour charger une image en base64
const loadImageBase64 = (filePath) => {
  try {
    const absolutePath = path.join(__dirname, filePath);
    if (fs.existsSync(absolutePath)) {
      return fs.readFileSync(absolutePath, "base64");
    }
    console.warn(`Image not found: ${absolutePath}`);
    return "";
  } catch (error) {
    console.error(`Error loading image ${filePath}:`, error.message);
    return "";
  }
};

// Fonction pour générer un certificat d'empreinte
async function generateImprintCertificate() {
  console.log("\n🎨 Génération du certificat d'empreinte...\n");

  // Charger le template
  const templatePath = "./public/templates/certificat2.html";
  const template = fs.readFileSync(templatePath, "utf8");

  // Charger les images
  const xkorinLogo = loadImageBase64("./public/logos/xkorin.png");
  const partnerLogo = loadImageBase64("./public/logos/main_humanbet.png");
  const bandImage = loadImageBase64("./public/templates/bande.png");
  const patternHumanBet = loadImageBase64(
    "./public/templates/pattern_humanbetv2.png"
  );

  // Générer le code de vérification
  const verificationCode =
    "TIS" +
    Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, "0") +
    "V";

  // Générer le QR code
  const qrCodeData = {
    test: true,
    recipient: TEST_DATA.recipient.name,
    program: TEST_DATA.program.name,
    project: TEST_DATA.project.name,
    verificationCode: verificationCode,
    date: new Date().toISOString(),
  };

  const qrCodeDataUrl = await QRCode.toDataURL(JSON.stringify(qrCodeData));

  // Dates
  const currentDate = new Date();
  const expirationDate = new Date(currentDate);
  expirationDate.setMonth(expirationDate.getMonth() + 3);

  // Préparer les données du certificat
  const certificateData = {
    xkorinLogo: xkorinLogo,
    partnerLogo: partnerLogo,
    bandImage: bandImage,
    bandeImage: bandImage,
    patternHumanBet: patternHumanBet,
    // Signatures (vides pour l'instant, à remplir manuellement)
    technicalReferentSignature: "",
    coordinatorSignature: "",
    // Informations du participant
    recipientName: TEST_DATA.recipient.name,
    // Informations de l'empreinte (utiliser la langue anglaise pour l'exemple)
    imprintName:
      TEST_DATA.imprint.name.en ||
      TEST_DATA.imprint.name.fr ||
      TEST_DATA.imprint.name,
    description:
      TEST_DATA.imprint.description.en ||
      TEST_DATA.imprint.description.fr ||
      TEST_DATA.imprint.description,
    imprintType: TEST_DATA.imprint.type,
    category: determineImprintCategory(TEST_DATA.imprint.score).toUpperCase(),
    score: TEST_DATA.imprint.score.toFixed(0),
    // Textes
    awardedTo: "AWARDED TO",
    verificationTitle: "To verify the authenticity of this certificate",
    additionalInfo:
      "Additional information regarding its scope of application is available on request, in accordance with the regulations in force on the Xkorin platform.",
    evaluationText: "Given the assessment of",
    // Programme et projet
    programName: TEST_DATA.program.name,
    projectName: TEST_DATA.project.name,
    // Signataires
    coordinatorName: TEST_DATA.coordinator.name,
    coordinatorTitle: TEST_DATA.coordinator.title,
    technicalReferentName: TEST_DATA.technicalReferent.name,
    technicalReferentTitle: TEST_DATA.technicalReferent.title,
    // Dates
    evaluationDate: Helper.formatDate(currentDate),
    decisionDate: Helper.formatDate(
      new Date(currentDate.getTime() + 2 * 24 * 60 * 60 * 1000)
    ),
    expirationDate: Helper.formatDate(expirationDate),
    verificationCode: verificationCode,
    qrCodeDataUrl: qrCodeDataUrl,
  };

  // Remplacer les images dans le template
  let modifiedTemplate = template;

  if (bandImage) {
    modifiedTemplate = modifiedTemplate.replace(
      /src="bande.png"/g,
      `src="data:image/png;base64,${bandImage}"`
    );
  }

  if (patternHumanBet) {
    modifiedTemplate = modifiedTemplate.replace(
      /url\("pattern_humanbetv2.png"\)/g,
      `url("data:image/png;base64,${patternHumanBet}")`
    );
  }

  if (xkorinLogo) {
    modifiedTemplate = modifiedTemplate.replace(
      /src="logos\/xkorin.png"/g,
      `src="data:image/png;base64,${xkorinLogo}"`
    );
  }

  if (partnerLogo) {
    modifiedTemplate = modifiedTemplate.replace(
      /src="logos\/main_humanbet.png"/g,
      `src="data:image/png;base64,${partnerLogo}"`
    );
  }

  // Rendre le template avec les données
  const html = mustache.render(modifiedTemplate, certificateData);

  // Créer le dossier de sortie
  const outputDir = "./public/certificats/test";
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Sauvegarder le HTML pour inspection
  const htmlPath = `${outputDir}/imprint_certificate_test.html`;
  fs.writeFileSync(htmlPath, html);
  console.log(`✅ HTML sauvegardé: ${htmlPath}`);

  // Générer le PDF avec Puppeteer
  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "networkidle0" });

  // Attendre que toutes les images soient chargées
  await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll("img"));
    await Promise.all(
      imgs.map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((resolve) => {
          img.addEventListener("load", resolve);
          img.addEventListener("error", resolve);
        });
      })
    );
  });

  await page.emulateMediaType("screen");

  const pdfPath = `${outputDir}/imprint_certificate_test.pdf`;
  await page.pdf({
    path: pdfPath,
    margin: { top: "5px", right: "10px", bottom: "5px", left: "10px" },
    printBackground: true,
    format: "A4",
  });

  await browser.close();

  console.log(`✅ PDF généré: ${pdfPath}\n`);
  return pdfPath;
}

// Fonction pour générer un certificat d'indice
async function generateIndexCertificate() {
  console.log("\n🎨 Génération du certificat d'indice...\n");

  // Charger le template
  const templatePath =
    "./public/certificats/modele/indice_certificate_html.html";

  if (!fs.existsSync(templatePath)) {
    console.error(`❌ Template not found: ${templatePath}`);
    console.log("Veuillez vous assurer que le template existe.");
    return null;
  }

  const template = fs.readFileSync(templatePath, "utf8");

  // Charger les images
  const xkorinLogo = loadImageBase64("./public/logos/xkorin.png");
  const mainLogo = loadImageBase64("./public/logos/main_humanbet.png"); // Logo technique
  const partnerLogo = loadImageBase64("./public/logos/main_humanbet.png");
  const bandImage = loadImageBase64("./public/templates/bande.png");
  const patternHumanBet = loadImageBase64(
    "./public/templates/pattern_humanbetv2.png"
  );

  // Générer le code de vérification
  const verificationCode =
    "IND" +
    Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, "0") +
    "V";

  // Générer le QR code
  const qrCodeData = {
    test: true,
    recipient: TEST_DATA.recipient.name,
    program: TEST_DATA.program.name,
    project: TEST_DATA.project.name,
    verificationCode: verificationCode,
    date: new Date().toISOString(),
  };

  const qrCodeDataUrl = await QRCode.toDataURL(JSON.stringify(qrCodeData));

  // Dates
  const currentDate = new Date();
  const expirationDate = new Date(currentDate);
  expirationDate.setMonth(expirationDate.getMonth() + 3);

  // Déterminer la catégorie O-rating basée sur le score global
  const categoryInfo = determineGlobalIndexCategory(
    TEST_DATA.index.globalIndex,
    "en"
  );

  // Fonction pour obtenir la classe CSS de la catégorie
  const getCategoryClass = (categoryName) => {
    const key = (categoryName || "").toUpperCase();
    const map = {
      "O-∞": "o-infinity",
      "O-E": "o-e",
      "O-S": "o-s",
      "O-AAA+": "o-aaa-plus",
      "O-AAA": "o-aaa",
      "O-AAA-": "o-aaa-minus",
      "O-AA+": "o-aa-plus",
      "O-AA": "o-aa",
      "O-AA-": "o-aa-minus",
      "O-A+": "o-a-plus",
      "O-A": "o-a",
      "O-A-": "o-a-minus",
      "O-BBB+": "o-bbb-plus",
      "O-BBB": "o-bbb",
      "O-BBB-": "o-bbb-minus",
      "O-BB+": "o-bb-plus",
      "O-BB": "o-bb",
      "O-BB-": "o-bb-minus",
      "O-B+": "o-b-plus",
      "O-B": "o-b",
      "O-B-": "o-b-minus",
      "O-C": "o-c",
      "O-CC": "o-cc",
      "O-CD": "o-cd",
      "O-D": "o-d",
    };
    return map[key] || "o-unknown";
  };

  // Préparer les données du certificat
  const certificateData = {
    xkorinLogo: xkorinLogo,
    mainLogo: mainLogo, // Logo technique pour la section signature
    partnerLogo: partnerLogo,
    programLogo: partnerLogo, // Logo du programme pour le header
    bandImage: bandImage,
    bandeImage: bandImage,
    patternHumanBet: patternHumanBet,
    // Signatures (vides pour l'instant - les utilisateurs peuvent signer manuellement)
    technicalReferentSignature: "", // Pas de signature par défaut
    coordinatorSignature: "", // Pas de signature par défaut
    // Informations du participant
    recipientName: TEST_DATA.recipient.name,
    // Indice global
    category: categoryInfo.name.toUpperCase(),
    categoryDescription: categoryInfo.description,
    categoryClass: getCategoryClass(categoryInfo.name),
    globalIndex: `${TEST_DATA.index.globalIndex} /6080`,
    confidenceScore: `${TEST_DATA.index.globalIndex} /6080`,
    // Programme et projet
    programName: TEST_DATA.program.name,
    projectName: TEST_DATA.project.name,
    // Programme/projet combiné pour l'affichage
    companyProject: `${TEST_DATA.program.name} / ${TEST_DATA.project.name}`,
    // Signataires (noms affichés même sans signatures)
    coordinatorName: TEST_DATA.coordinator.name,
    coordinatorTitle: TEST_DATA.coordinator.title,
    technicalReferentName: TEST_DATA.technicalReferent.name,
    technicalReferentTitle: TEST_DATA.technicalReferent.title,
    // Dates
    evaluationDate: Helper.formatDate(currentDate),
    decisionDate: Helper.formatDate(
      new Date(currentDate.getTime() + 2 * 24 * 60 * 60 * 1000)
    ),
    expirationDate: Helper.formatDate(expirationDate),
    verificationCode: verificationCode,
    qrCodeDataUrl: qrCodeDataUrl,
    // Textes traduits
    awardedTo: "AWARDED TO",
    validity: "VALID UNTIL",
    verificationTitle: "To verify the authenticity of this score",
    confidenceTitle: "YOUR INCLUSIVE CONFIDENCE INDEX",
    imprintsSummary: "SUMMARY OF YOUR IMPRINTS",
    confidenceLevelLabel: "Level",
    givenEvaluation: "Given the assessment of",
    givenDecision: "Given the decision of",
    companyProjectLabel: "Assessment / Project",
    // Scores des empreintes (formater pour le template)
    imprintScores: TEST_DATA.index.imprints.map((imprint) => ({
      name: imprint.name.en || imprint.name.fr || imprint.name,
      score: imprint.score,
      maxScore: imprint.maxScore,
      color: imprint.color,
      percentage: Math.round((imprint.score / imprint.maxScore) * 100),
    })),
    // Audit info (pas d'audit pour le test)
    showAuditor: false,
    isAudited: false,
    auditedDate: null,
  };

  // Remplacer les images dans le template
  let modifiedTemplate = template;

  if (bandImage) {
    modifiedTemplate = modifiedTemplate.replace(
      /src="bande.png"/g,
      `src="data:image/png;base64,${bandImage}"`
    );
  }

  if (patternHumanBet) {
    modifiedTemplate = modifiedTemplate.replace(
      /url\("pattern_humanbetv2.png"\)/g,
      `url("data:image/png;base64,${patternHumanBet}")`
    );
  }

  if (xkorinLogo) {
    modifiedTemplate = modifiedTemplate.replace(
      /src="logos\/xkorin.png"/g,
      `src="data:image/png;base64,${xkorinLogo}"`
    );
  }

  if (partnerLogo) {
    modifiedTemplate = modifiedTemplate.replace(
      /src="logos\/main_humanbet.png"/g,
      `src="data:image/png;base64,${partnerLogo}"`
    );
  }

  // Rendre le template avec les données
  const html = mustache.render(modifiedTemplate, certificateData);

  // Créer le dossier de sortie
  const outputDir = "./public/certificats/test";
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Sauvegarder le HTML pour inspection
  const htmlPath = `${outputDir}/index_certificate_test.html`;
  fs.writeFileSync(htmlPath, html);
  console.log(`✅ HTML sauvegardé: ${htmlPath}`);

  // Générer le PDF avec Puppeteer
  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "networkidle0" });

  await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll("img"));
    await Promise.all(
      imgs.map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((resolve) => {
          img.addEventListener("load", resolve);
          img.addEventListener("error", resolve);
        });
      })
    );
  });

  await page.emulateMediaType("screen");

  const pdfPath = `${outputDir}/index_certificate_test.pdf`;
  await page.pdf({
    path: pdfPath,
    margin: { top: "5px", right: "10px", bottom: "5px", left: "10px" },
    printBackground: true,
    format: "A4",
  });

  await browser.close();

  console.log(`✅ PDF généré: ${pdfPath}\n`);
  return pdfPath;
}

// Fonction principale
async function main() {
  console.log("\n" + "=".repeat(60));
  console.log("   📜 GÉNÉRATION DE CERTIFICATS DE TEST");
  console.log("=".repeat(60));
  console.log("\nDonnées de test:");
  console.log(`  👤 Participant: ${TEST_DATA.recipient.name}`);
  console.log(`  📋 Programme: ${TEST_DATA.program.name}`);
  console.log(`  🎯 Projet: ${TEST_DATA.project.name}`);
  console.log(`  ✍️  Coordinatrice: ${TEST_DATA.coordinator.name}`);
  console.log(`  🔬 Référente Technique: ${TEST_DATA.technicalReferent.name}`);
  console.log("\n" + "=".repeat(60) + "\n");

  try {
    // Générer le certificat d'empreinte
    await generateImprintCertificate();

    // Générer le certificat d'indice
    await generateIndexCertificate();

    console.log("\n" + "=".repeat(60));
    console.log("   ✅ GÉNÉRATION TERMINÉE AVEC SUCCÈS");
    console.log("=".repeat(60));
    console.log("\nLes certificats sont disponibles dans:");
    console.log("  📁 ./public/certificats/test/");
    console.log("\n");
  } catch (error) {
    console.error("\n❌ Erreur lors de la génération:", error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Exécuter le script
if (require.main === module) {
  main();
}

module.exports = { generateImprintCertificate, generateIndexCertificate };
