const mongoose = require("mongoose");
const { Schema } = mongoose;
// Define the Employee schema extending the User schema
const EmployeeSchema = new mongoose.Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "users", // Reference to the User model
      required: true,
    },
    isAdmin: {
      type: Boolean,
      default: false,
    },
    address: {
      rue: { type: String },
      rue2: { type: String }, // Address Line 2
      city: { type: String },
      state: { type: String },
      country: { type: String },
      postcode: { type: String },
    },
    function: {
      type: String,
    },

    institutionId: { type: mongoose.Schema.Types.ObjectId, ref: "institution" },
  },
  { timestamps: true }
);

// Create the Employee model using the discriminator
const Employee = mongoose.model("employees", EmployeeSchema);
module.exports = Employee;
