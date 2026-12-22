const propertySchema = require("../models/PropertySchema");
const bookingSchema = require("../models/BookingSchema");
const { toImageRecords, removeImages } = require("../utils/upload");
const { parseAmenities } = require("../utils/amenities");

// Only these fields can be set by the owner. Everything else (ownerId, ownerName, images)
// is set by the server, so a request cannot overwrite them.
const EDITABLE_FIELDS = [
  "propertyType",
  "propertyAdType",
  "propertyAddress",
  "ownerContact",
  "propertyAmt",
  "additionalInfo",
];

const pickFields = (body = {}, fields) => {
  const picked = Object.fromEntries(fields.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));
  const amenities = parseAmenities(body.amenities);
  if (amenities !== undefined) picked.amenities = amenities;
  return picked;
};

////////// add a property //////////
const addPropertyController = async (req, res) => {
  const images = toImageRecords(req.files);
  try {
    const property = await propertySchema.create({
      ...pickFields(req.body, EDITABLE_FIELDS),
      ownerId: req.user._id,
      ownerName: req.user.name,
      propertyImage: images,
      isAvailable: "Available",
    });
    return res.status(201).send({ success: true, message: "New property has been added", data: property });
  } catch (error) {
    removeImages(images); // don't keep files for a property that was not saved
    throw error;
  }
};

////////// properties of the logged-in owner //////////
const getAllOwnerPropertiesController = async (req, res) => {
  const properties = await propertySchema.find({ ownerId: req.user._id }).sort({ createdAt: -1 });
  return res.status(200).send({ success: true, data: properties });
};

////////// update one of the owner's properties //////////
const updatePropertyController = async (req, res) => {
  const newImages = toImageRecords(req.files);
  try {
    const property = await propertySchema.findOne({ _id: req.params.propertyid, ownerId: req.user._id });
    if (!property) {
      removeImages(newImages);
      return res.status(404).send({ success: false, message: "Property not found" });
    }

    Object.assign(property, pickFields(req.body, [...EDITABLE_FIELDS, "isAvailable"]));

    const oldImages = property.propertyImage;
    if (newImages.length > 0) property.propertyImage = newImages;

    await property.save();
    if (newImages.length > 0) removeImages(oldImages);

    return res.status(200).send({ success: true, message: "Property updated successfully", data: property });
  } catch (error) {
    removeImages(newImages);
    throw error;
  }
};

////////// delete one of the owner's properties //////////
const deletePropertyController = async (req, res) => {
  const property = await propertySchema.findOneAndDelete({
    _id: req.params.propertyid,
    ownerId: req.user._id,
  });
  if (!property) {
    return res.status(404).send({ success: false, message: "Property not found" });
  }

  removeImages(property.propertyImage);
  await bookingSchema.deleteMany({ propertyId: property._id });

  return res.status(200).send({ success: true, message: "The property has been deleted" });
};

////////// bookings made on the owner's properties //////////
const getAllBookingsController = async (req, res) => {
  const bookings = await bookingSchema
    .find({ ownerId: req.user._id })
    .populate("propertyId", "propertyAddress propertyType propertyAdType")
    .sort({ createdAt: -1 });
  return res.status(200).send({ success: true, data: bookings });
};

////////// owner marks a booking as booked or pending //////////
const handleAllBookingstatusController = async (req, res) => {
  const { status } = req.body ?? {};
  if (!["pending", "booked"].includes(status)) {
    return res.status(400).send({ success: false, message: "Status must be pending or booked" });
  }

  const booking = await bookingSchema.findOne({ _id: req.params.bookingid, ownerId: req.user._id });
  if (!booking) {
    return res.status(404).send({ success: false, message: "Booking not found" });
  }

  booking.bookingStatus = status;
  await booking.save();

  // A booked property is no longer available to other renters.
  await propertySchema.updateOne(
    { _id: booking.propertyId, ownerId: req.user._id },
    { isAvailable: status === "booked" ? "Unavailable" : "Available" }
  );

  return res.status(200).send({ success: true, message: `Booking marked as ${status}` });
};

module.exports = {
  addPropertyController,
  getAllOwnerPropertiesController,
  updatePropertyController,
  deletePropertyController,
  getAllBookingsController,
  handleAllBookingstatusController,
};
