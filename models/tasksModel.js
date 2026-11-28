const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    lead: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Leads",
      required: [true, "Lead is required"],
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
      required: [true, "Assigned user is required"],
    },

    dueDate: {
      type: Date,
      required: [true, "Due date is required"],
    },

    status: {
      type: String,
      enum: ["Pending", "In Progress", "Completed","Lost"],
      default: "Pending",
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
     deletedAt: {
      type: Date,
      default: null,
    },
     deletedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users"
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
      required: true,
    },
  },
  { timestamps: true }
);



module.exports = mongoose.model("Tasks", taskSchema);