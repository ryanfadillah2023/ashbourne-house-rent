const mongoose = require("mongoose");

const bookingModel = new mongoose.Schema(
  {
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "property",
      required: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    userName: {
      type: String,
      required: [true, "Please provide a User Name"],
      trim: true,
      maxlength: [60, "Name must be at most 60 characters"],
    },
    phone: {
      type: String,
      required: [true, "Please provide a Phone Number"],
      trim: true,
      match: [/^\+?[0-9][0-9\s-]{6,19}$/, "Please provide a valid phone number"],
    },
    bookingStatus: {
      type: String,
      enum: { values: ["pending", "booked"], message: "Invalid booking status" },
      default: "pending",
    },
  },
  { timestamps: true }
);

bookingModel.index({ propertyId: 1, userId: 1 });

bookingModel.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const bookingSchema = mongoose.model("booking", bookingModel);

module.exports = bookingSchema;
