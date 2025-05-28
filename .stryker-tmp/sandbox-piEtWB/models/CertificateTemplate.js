// @ts-nocheck
function stryNS_9fa48() {
  var g = typeof globalThis === 'object' && globalThis && globalThis.Math === Math && globalThis || new Function("return this")();
  var ns = g.__stryker__ || (g.__stryker__ = {});
  if (ns.activeMutant === undefined && g.process && g.process.env && g.process.env.__STRYKER_ACTIVE_MUTANT__) {
    ns.activeMutant = g.process.env.__STRYKER_ACTIVE_MUTANT__;
  }
  function retrieveNS() {
    return ns;
  }
  stryNS_9fa48 = retrieveNS;
  return retrieveNS();
}
stryNS_9fa48();
function stryCov_9fa48() {
  var ns = stryNS_9fa48();
  var cov = ns.mutantCoverage || (ns.mutantCoverage = {
    static: {},
    perTest: {}
  });
  function cover() {
    var c = cov.static;
    if (ns.currentTestId) {
      c = cov.perTest[ns.currentTestId] = cov.perTest[ns.currentTestId] || {};
    }
    var a = arguments;
    for (var i = 0; i < a.length; i++) {
      c[a[i]] = (c[a[i]] || 0) + 1;
    }
  }
  stryCov_9fa48 = cover;
  cover.apply(null, arguments);
}
function stryMutAct_9fa48(id) {
  var ns = stryNS_9fa48();
  function isActive(id) {
    if (ns.activeMutant === id) {
      if (ns.hitCount !== void 0 && ++ns.hitCount > ns.hitLimit) {
        throw new Error('Stryker: Hit count limit reached (' + ns.hitCount + ')');
      }
      return true;
    }
    return false;
  }
  stryMutAct_9fa48 = isActive;
  return isActive(id);
}
const mongoose = require("mongoose");
const {
  Schema
} = mongoose;

/**
 * Certificate template model
 * Stores dynamic information for certificate generation
 */
const certificateTemplateSchema = new Schema(stryMutAct_9fa48("3874") ? {} : (stryCov_9fa48("3874"), {
  name: stryMutAct_9fa48("3875") ? {} : (stryCov_9fa48("3875"), {
    type: String,
    required: stryMutAct_9fa48("3876") ? false : (stryCov_9fa48("3876"), true),
    unique: stryMutAct_9fa48("3877") ? false : (stryCov_9fa48("3877"), true)
  }),
  programId: stryMutAct_9fa48("3878") ? {} : (stryCov_9fa48("3878"), {
    type: Schema.Types.ObjectId,
    ref: "program",
    required: stryMutAct_9fa48("3880") ? true : (stryCov_9fa48("3880"), false)
  }),
  isDefault: stryMutAct_9fa48("3881") ? {} : (stryCov_9fa48("3881"), {
    type: Boolean,
    default: stryMutAct_9fa48("3882") ? true : (stryCov_9fa48("3882"), false)
  }),
  technicalReferent: stryMutAct_9fa48("3883") ? {} : (stryCov_9fa48("3883"), {
    name: stryMutAct_9fa48("3884") ? {} : (stryCov_9fa48("3884"), {
      type: String,
      required: stryMutAct_9fa48("3885") ? false : (stryCov_9fa48("3885"), true)
    }),
    title: stryMutAct_9fa48("3886") ? {} : (stryCov_9fa48("3886"), {
      type: String,
      default: "Référent technique"
    }),
    signature: stryMutAct_9fa48("3888") ? {} : (stryCov_9fa48("3888"), {
      type: String,
      // Path to signature image
      required: stryMutAct_9fa48("3889") ? false : (stryCov_9fa48("3889"), true)
    })
  }),
  coordinator: stryMutAct_9fa48("3890") ? {} : (stryCov_9fa48("3890"), {
    name: stryMutAct_9fa48("3891") ? {} : (stryCov_9fa48("3891"), {
      type: String,
      required: stryMutAct_9fa48("3892") ? false : (stryCov_9fa48("3892"), true)
    }),
    title: stryMutAct_9fa48("3893") ? {} : (stryCov_9fa48("3893"), {
      type: String,
      default: "Coordinateur Général"
    }),
    signature: stryMutAct_9fa48("3895") ? {} : (stryCov_9fa48("3895"), {
      type: String,
      // Path to signature image
      required: stryMutAct_9fa48("3896") ? false : (stryCov_9fa48("3896"), true)
    })
  }),
  logos: stryMutAct_9fa48("3897") ? {} : (stryCov_9fa48("3897"), {
    main: stryMutAct_9fa48("3898") ? {} : (stryCov_9fa48("3898"), {
      type: String,
      // Path to main logo image
      required: stryMutAct_9fa48("3899") ? false : (stryCov_9fa48("3899"), true)
    }),
    partner: stryMutAct_9fa48("3900") ? {} : (stryCov_9fa48("3900"), {
      type: String,
      // Path to partner logo image
      required: stryMutAct_9fa48("3901") ? true : (stryCov_9fa48("3901"), false)
    })
  }),
  certificationPeriod: stryMutAct_9fa48("3902") ? {} : (stryCov_9fa48("3902"), {
    type: Number,
    // Number of months the certificate is valid
    default: 12
  }),
  additionalInfo: stryMutAct_9fa48("3903") ? {} : (stryCov_9fa48("3903"), {
    type: String,
    default: "Des informations complémentaires concernant son champ d'applications, sont disponibles sur demande, conformément aux dispositions en vigueur sur la plateforme Xkorin"
  }),
  translations: stryMutAct_9fa48("3905") ? {} : (stryCov_9fa48("3905"), {
    // Store translations for different languages
    type: Map,
    of: stryMutAct_9fa48("3906") ? {} : (stryCov_9fa48("3906"), {
      awarded_to: String,
      validity: String,
      verification_title: String,
      technical_referent_title: String,
      coordinator_title: String,
      auditor_title: String
    }),
    default: stryMutAct_9fa48("3907") ? {} : (stryCov_9fa48("3907"), {
      fr: stryMutAct_9fa48("3908") ? {} : (stryCov_9fa48("3908"), {
        awarded_to: "EST DÉCERNÉ À",
        validity: "VALIDITÉ",
        verification_title: "Pour vérifier l'authenticité de cette notation",
        technical_referent_title: "Référent technique",
        coordinator_title: "Coordinateur Général",
        auditor_title: "AUDITEUR"
      }),
      en: stryMutAct_9fa48("3915") ? {} : (stryCov_9fa48("3915"), {
        awarded_to: "AWARDED TO",
        validity: "VALID UNTIL",
        verification_title: "To verify the authenticity of this certificate",
        technical_referent_title: "Technical referent",
        coordinator_title: "General Coordinator",
        auditor_title: "AUDITOR"
      })
    })
  }),
  createdAt: stryMutAct_9fa48("3922") ? {} : (stryCov_9fa48("3922"), {
    type: Date,
    default: Date.now
  }),
  updatedAt: stryMutAct_9fa48("3923") ? {} : (stryCov_9fa48("3923"), {
    type: Date,
    default: Date.now
  })
}), stryMutAct_9fa48("3924") ? {} : (stryCov_9fa48("3924"), {
  timestamps: stryMutAct_9fa48("3925") ? false : (stryCov_9fa48("3925"), true)
}));

// Create a default template when none exists
certificateTemplateSchema.statics.createDefaultIfNoneExists = async function () {
  if (stryMutAct_9fa48("3926")) {
    {}
  } else {
    stryCov_9fa48("3926");
    const count = await this.countDocuments();
    if (stryMutAct_9fa48("3929") ? count !== 0 : stryMutAct_9fa48("3928") ? false : stryMutAct_9fa48("3927") ? true : (stryCov_9fa48("3927", "3928", "3929"), count === 0)) {
      if (stryMutAct_9fa48("3930")) {
        {}
      } else {
        stryCov_9fa48("3930");
        await this.create(stryMutAct_9fa48("3931") ? {} : (stryCov_9fa48("3931"), {
          name: "Default Template",
          isDefault: stryMutAct_9fa48("3933") ? false : (stryCov_9fa48("3933"), true),
          technicalReferent: stryMutAct_9fa48("3934") ? {} : (stryCov_9fa48("3934"), {
            name: "Dr Mathias MONDO",
            title: "Référent technique",
            signature: "./public/logos/signaturemondo.PNG"
          }),
          coordinator: stryMutAct_9fa48("3938") ? {} : (stryCov_9fa48("3938"), {
            name: "M. Désiré Boniface AMBADIANG",
            title: "Coordinateur Général",
            signature: "./public/logos/signatureCoordonateur.png"
          }),
          logos: stryMutAct_9fa48("3942") ? {} : (stryCov_9fa48("3942"), {
            main: "./public/logos/xkorin.png",
            partner: "./public/logos/main_humanbet.png"
          })
        }));
      }
    }
  }
};
const CertificateTemplate = mongoose.model("certificateTemplate", certificateTemplateSchema);

// Create default template if none exists
CertificateTemplate.createDefaultIfNoneExists().catch(stryMutAct_9fa48("3946") ? () => undefined : (stryCov_9fa48("3946"), error => console.error("Error creating default certificate template:", error)));
module.exports = CertificateTemplate;