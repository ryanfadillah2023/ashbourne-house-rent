const mongoose = require("mongoose");

const USER_TYPES = ["Renter", "Owner", "Admin"];

const userModel = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [60, "Name must be at most 60 characters"],
      // "rizky pratama" -> "Rizky pratama"
      set: (value) =>
        typeof value === "string" && value.trim()
          ? value.trim().charAt(0).toUpperCase() + value.trim().slice(1)
          : value,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false, // never returned unless explicitly requested
    },
    type: {
      type: String,
      enum: { values: USER_TYPES, message: "Invalid user type" },
      required: [true, "User type is required"],
    },
    // Only used for owners: an admin must grant an owner before they can list properties.
    granted: {
      type: String,
      enum: ["granted", "ungranted"],
    },
    passwordChangedAt: { type: Date, select: false },
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

userModel.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.passwordChangedAt;
    delete ret.resetPasswordToken;
    delete ret.resetPasswordExpires;
    delete ret.__v;
    return ret;
  },
});

const userSchema = mongoose.model("user", userModel);

module.exports = userSchema;
module.exports.USER_TYPES = USER_TYPES;
