const mongoose = require("mongoose");
const { Schema } = mongoose;

/**
 * Action schema
 * Represents an action that can be performed by a user in a step
 */
const actionSchema = new Schema(
  {
    label: {
      type: String,
      required: true,
      description: "Text displayed on the button",
    },
    status: {
      type: String,
      enum: ["enabled", "disabled"],
      required: true,
      description: "State of the button for the interface",
    },
    actionState: {
      type: String,
      required: false,
      description: "Descriptive message displayed near the button",
    },
    type: {
      type: String,
      required: true,
      description: "Semantic name of the action that the frontend must perform",
    },
    params: {
      type: Schema.Types.Mixed,
      required: false,
      description: "Object containing the necessary parameters, like IDs",
    },
  },
  {
    timestamps: true,
    _id: true,
  }
);

const Action = mongoose.model("Action", actionSchema);

module.exports = Action;
