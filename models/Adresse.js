const mongoose = require("mongoose");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { Schema } = require("mongoose");

const AdresseSchema = new mongoose.Schema(
  {
    rue: {
      type: String,
      required: true,
    },
    rue2: {
      type: String,
      required: false,
    },
    codePostal: {
      type: String,
      required: true,
    },
    cityId: {
      type: Schema.Types.ObjectId,
      ref: "city",
      required: true,
    },
  },
  { timestamps: true }
);

AdresseSchema.plugin(aggregatePaginate);

const Adresse = mongoose.model("adresse", AdresseSchema);
module.exports = Adresse;
