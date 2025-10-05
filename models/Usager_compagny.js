// user_company.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const UsagerCompanySchema = new Schema(
  {
    usager: {
      type: Schema.Types.ObjectId,
      ref: "Usager", // Reference to the Usager model
      required: true,
    },
    company: {
      type: Schema.Types.ObjectId,
      ref: "company", // Reference to the Company model
      required: true,
    },
    isPromoter: {
      type: Boolean,
      default: false, // Indicates if the user is a promoter for this company
    },
  },
  { timestamps: true }
);

// Create the model for User-Company relationships
const UsagerCompany = mongoose.model("usager_companies", UsagerCompanySchema);
module.exports = UsagerCompany;
