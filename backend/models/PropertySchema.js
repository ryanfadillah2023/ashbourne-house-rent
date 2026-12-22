const mongoose = require("mongoose");
const { AMENITIES } = require("../utils/amenities");

const imageModel = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    path: { type: String, required: true },
  },
  { _id: false }
);

const propertyModel = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    ownerName: { type: String, trim: true },
    propertyType: {
      type: String,
      enum: { values: ["residential", "commercial"], message: "Invalid property type" },
      required: [true, "Please provide a Property Type"],
    },
    propertyAdType: {
      type: String,
      enum: { values: ["rent", "sale"], message: "Invalid property ad type" },
      required: [true, "Please provide a Property Ad Type"],
    },
    propertyAddress: {
      type: String,
      required: [true, "Please provide an Address"],
      trim: true,
      maxlength: [300, "Address must be at most 300 characters"],
    },
    ownerContact: {
      type: String,
      required: [true, "Please provide owner contact"],
      trim: true,
      match: [/^\+?[0-9][0-9\s-]{6,19}$/, "Please provide a valid contact number"],
    },
    propertyAmt: {
      type: Number,
      required: [true, "Please provide the property amount"],
      min: [0, "Amount cannot be negative"],
    },
    propertyImage: { type: [imageModel], default: [] },
    amenities: {
      type: [{ type: String, enum: { values: AMENITIES, message: "Unknown amenity: {VALUE}" } }],
      default: [],
    },
    additionalInfo: {
      type: String,
      trim: true,
      maxlength: [1000, "Additional info must be at most 1000 characters"],
    },
    isAvailable: {
      type: String,
      enum: { values: ["Available", "Unavailable"], message: "Invalid availability" },
      default: "Available",
    },
  },
  { timestamps: true }
);

propertyModel.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const propertySchema = mongoose.model("property", propertyModel);

module.exports = propertySchema;
