const mongoose = require("mongoose");
const Schema = mongoose.Schema;

/**
 * Schema for translated titles
 */
const TranslatedTitleSchema = new Schema(
  {
    fr: {
      type: String,
      required: true,
    },
    en: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

/**
 * Schema for translated activities
 */
const TranslatedActivitySchema = new Schema(
  {
    fr: {
      type: String,
      required: true,
    },
    en: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

/**
 * Schema for activities with NAF code
 */
const ActivitySchema = new Schema(
  {
    NAF: {
      type: String,
      required: true,
      unique: true,
    },
    activity: {
      type: TranslatedActivitySchema,
      required: true,
    },
  },
  { _id: false }
);

/**
 * Activity Sector Content schema
 */
const ActivitySectorContentSchema = new Schema(
  {
    Title: {
      type: TranslatedTitleSchema,
      required: true,
    },
    ACTIVITY: {
      type: [ActivitySchema],
      required: true,
      default: [],
    },
  },
  { _id: false }
);

/**
 * Activity Sector schema
 * Represents a business activity sector with its activities and translations
 */
const ActivitySectorSchema = new Schema(
  {
    ACTIVITY_SECTOR: {
      type: ActivitySectorContentSchema,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create index on NAF codes to ensure uniqueness across all sectors
ActivitySectorSchema.index({ "ACTIVITY_SECTOR.ACTIVITY.NAF": 1 });

// Create indexes for text search on titles and activities in both languages
ActivitySectorSchema.index({
  "ACTIVITY_SECTOR.Title.fr": "text",
  "ACTIVITY_SECTOR.Title.en": "text",
  "ACTIVITY_SECTOR.ACTIVITY.activity.fr": "text",
  "ACTIVITY_SECTOR.ACTIVITY.activity.en": "text",
});

module.exports = mongoose.model("ActivitySector", ActivitySectorSchema);
