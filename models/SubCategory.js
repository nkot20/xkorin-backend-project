// FootprintSchema.js
const mongoose = require("mongoose");

const SubCategorySchema = new mongoose.Schema(
  {
    label: {
      type: String,
    },
    fr: {
      type: String,
    },
    en: {
      type: String,
    },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "categories" },
    profilId: { type: mongoose.Schema.Types.ObjectId, ref: "profil" },
  },
  { timestamps: true }
);

const SubCategory = mongoose.model("subcategory", SubCategorySchema);

module.exports = SubCategory;
