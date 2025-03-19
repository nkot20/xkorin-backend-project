const mongoose = require("mongoose");
const { Schema } = mongoose;

/**
 * Certificate template model
 * Stores dynamic information for certificate generation
 */
const certificateTemplateSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    programId: {
      type: Schema.Types.ObjectId,
      ref: "program",
      required: false,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    technicalReferent: {
      name: {
        type: String,
        required: true,
      },
      title: {
        type: String,
        default: "Référent technique",
      },
      signature: {
        type: String, // Path to signature image
        required: true,
      },
    },
    coordinator: {
      name: {
        type: String,
        required: true,
      },
      title: {
        type: String,
        default: "Coordinateur Général",
      },
      signature: {
        type: String, // Path to signature image
        required: true,
      },
    },
    logos: {
      main: {
        type: String, // Path to main logo image
        required: true,
      },
      partner: {
        type: String, // Path to partner logo image
        required: false,
      },
    },
    certificationPeriod: {
      type: Number, // Number of months the certificate is valid
      default: 12,
    },
    additionalInfo: {
      type: String,
      default:
        "Des informations complémentaires concernant son champ d'applications, sont disponibles sur demande, conformément aux dispositions en vigueur sur la plateforme Xkorin",
    },
    translations: {
      // Store translations for different languages
      type: Map,
      of: {
        awarded_to: String,
        validity: String,
        verification_title: String,
        technical_referent_title: String,
        coordinator_title: String,
        auditor_title: String,
      },
      default: {
        fr: {
          awarded_to: "EST DÉCERNÉ À",
          validity: "VALIDITÉ",
          verification_title: "Pour vérifier l'authenticité de cette notation",
          technical_referent_title: "Référent technique",
          coordinator_title: "Coordinateur Général",
          auditor_title: "AUDITEUR",
        },
        en: {
          awarded_to: "AWARDED TO",
          validity: "VALID UNTIL",
          verification_title: "To verify the authenticity of this certificate",
          technical_referent_title: "Technical Reference",
          coordinator_title: "General Coordinator",
          auditor_title: "AUDITOR",
        },
      },
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Create a default template when none exists
certificateTemplateSchema.statics.createDefaultIfNoneExists =
  async function () {
    const count = await this.countDocuments();
    if (count === 0) {
      await this.create({
        name: "Default Template",
        isDefault: true,
        technicalReferent: {
          name: "Dr Mathias MONDO",
          title: "Référent technique",
          signature: "./public/logos/signaturemondo.PNG",
        },
        coordinator: {
          name: "M. Désiré Boniface AMBADIANG",
          title: "Coordinateur Général",
          signature: "./public/logos/signatureCoordonateur.png",
        },
        logos: {
          main: "./public/logos/xkorin.png",
          partner: "./public/logos/main_humanbet.png",
        },
      });
    }
  };

const CertificateTemplate = mongoose.model(
  "certificateTemplate",
  certificateTemplateSchema
);

// Create default template if none exists
CertificateTemplate.createDefaultIfNoneExists().catch((error) =>
  console.error("Error creating default certificate template:", error)
);

module.exports = CertificateTemplate;
