const mongoose = require("mongoose");
const Schema = mongoose.Schema;

/**
 * Contact Form schema
 * Represents a contact form submission for requesting a demo
 */
const ContactFormSchema = new Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Full name must be at least 2 characters long"],
      maxlength: [100, "Full name must not exceed 100 characters"],
    },
    workEmail: {
      type: String,
      required: [true, "Work email is required"],
      trim: true,
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address",
      ],
    },
    organization: {
      type: String,
      required: [true, "Organization is required"],
      trim: true,
      minlength: [2, "Organization name must be at least 2 characters long"],
      maxlength: [200, "Organization name must not exceed 200 characters"],
    },
    country: {
      type: String,
      required: [true, "Country is required"],
      trim: true,
    },
    measurementGoal: {
      type: String,
      required: [true, "Measurement goal is required"],
      trim: true,
      minlength: [10, "Please provide more details about what you want to measure"],
      maxlength: [1000, "Measurement goal must not exceed 1000 characters"],
    },
    status: {
      type: String,
      enum: ["pending", "contacted", "demo_scheduled", "completed", "cancelled"],
      default: "pending",
    },
    isProcessed: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Create index on email for faster lookups
ContactFormSchema.index({ workEmail: 1 });

// Create index on status and createdAt for filtering and sorting
ContactFormSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("ContactForm", ContactFormSchema);
