const mongoose = require("mongoose");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { Schema } = require("mongoose");

const UsagerSchema = new Schema(
  {
    profil_id: [{ type: Schema.Types.ObjectId, ref: "profil" }],
    user_id: [{ type: Schema.Types.ObjectId, ref: "users" }],
    matrimonial_status: {
      type: String,
      enum: ["Single", "Married", "Other"],
    },
    level_of_education: {
      type: String,
      enum: [
        "Self-taugh",
        "1st School Living Certificate ",
        "GCE O Level/ CAP",
        "GCE A Level",
        "1st year Undergraduate",
        "2nd year undergraduate",
        "3rd year undergraduate",
        "Postgraduate +1year",
        "Masters",
        "PhD",
        "Other",
      ],
    },
    mobile_no: {
      type: String,
      required: false,
    },
    birthdate: {
      type: Date,
      required: false,
    },
    gender: {
      type: String,
    },
    location: {
      name: {
        type: String,
        required: false,
      },
      type: {
        type: String,
        enum: ["Point"],
        required: false,
      },
      coordinates: {
        type: [Number],
        required: false,
        validate: {
          validator: function (coords) {
            if (!coords || coords.length === 0) return true; // Allow empty for optional field
            return (
              coords.length === 2 &&
              coords[0] >= -180 &&
              coords[0] <= 180 && // longitude
              coords[1] >= -90 &&
              coords[1] <= 90
            ); // latitude
          },
          message: (props) =>
            `${props.value} is not a valid coordinate array [longitude, latitude]`,
        },
      },
      localization: {
        name: {
          type: String,
          required: false,
        },
        coordinates: {
          type: {
            type: String,
            default: 'Point',
            enum: ['Point']
          },
          coordinates: {
            type: [Number],
            required: false,
            validate: {
              validator: function(coords) {
                if (!coords || coords.length === 0) return true; // Allow empty for optional field
                return coords.length === 2 && 
                       coords[0] >= -180 && coords[0] <= 180 &&  // longitude
                       coords[1] >= -90 && coords[1] <= 90;      // latitude
              },
              message: props => `${props.value} n'est pas un tableau de coordonnées valide [longitude, latitude]`
            }
          }
        }
      },
      localization: {
        name: {
          type: String,
          required: false,
        },
        coordinates: {
          type: {
            type: String,
            default: 'Point',
            enum: ['Point']
          },
          coordinates: {
            type: [Number],
            required: false,
            validate: {
              validator: function(coords) {
                if (!coords || coords.length === 0) return true; // Allow empty for optional field
                return coords.length === 2 && 
                       coords[0] >= -180 && coords[0] <= 180 &&  // longitude
                       coords[1] >= -90 && coords[1] <= 90;      // latitude
              },
              message: props => `${props.value} n'est pas un tableau de coordonnées valide [longitude, latitude]`
            }
          }
        }
      },
      function: {
        type: String
      },
      created_date: {
        type: Date,
        default: Date.now(),
      },
      updated_date: {
        type: Date,
        default: Date.now(),
      },
}, { timestamps: true });

// Custom validator to ensure that if location.type is provided, coordinates are also provided
UsagerSchema.pre("save", function (next) {
  if (
    this.location &&
    this.location.type &&
    (!this.location.coordinates || this.location.coordinates.length === 0)
  ) {
    const error = new Error(
      "if location.type is provided, location.coordinates must be provided"
    );
    return next(error);
  }
  if (
    this.location &&
    this.location.coordinates &&
    this.location.coordinates.length > 0 &&
    !this.location.type
  ) {
    this.location.type = "Point"; // Set default type if coordinates are provided
  }
  next();
});

// Index for location coordinates - only if location exists
UsagerSchema.index({ location: "2dsphere" });

// Index for localization coordinates
UsagerSchema.index({ "localization.coordinates": '2dsphere' });

// Index for localization coordinates
UsagerSchema.index({ "localization.coordinates": '2dsphere' });

UsagerSchema.plugin(aggregatePaginate);

const usager = mongoose.model("usager", UsagerSchema);
module.exports = usager;
