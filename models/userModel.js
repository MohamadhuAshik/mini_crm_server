const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      // required: [true, "Password is required"],
      // select: false,
    },

    phoneNumber: {
      type: String,
      trim: true,
    },

    role: {
      type: String,
      enum: ["admin", "user"],
      default: "user",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    googleId: {
      type: String,
      unique: true,
      sparse: true
    },

    profileImage: {
      type: String
    },

    authProvider: {
      type: String,
      default: "google"
    }
  },
  { timestamps: true }
);

userModel = mongoose.model("Users", userSchema);

module.exports = userModel