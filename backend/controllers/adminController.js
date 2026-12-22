const userSchema = require("../models/UserSchema");
const propertySchema = require("../models/PropertySchema");
const bookingSchema = require("../models/BookingSchema");

////////// all users //////////
const getAllUsersController = async (req, res) => {
  const users = await userSchema.find({}).sort({ createdAt: -1 });
  return res.status(200).send({ success: true, data: users });
};

////////// grant or ungrant an owner //////////
const handleStatusController = async (req, res) => {
  const { granted } = req.body ?? {};
  if (!["granted", "ungranted"].includes(granted)) {
    return res.status(400).send({ success: false, message: "Status must be granted or ungranted" });
  }

  const user = await userSchema.findById(req.params.userid);
  if (!user) {
    return res.status(404).send({ success: false, message: "User not found" });
  }
  if (user.type !== "Owner") {
    return res.status(400).send({ success: false, message: "Only owner accounts can be granted" });
  }

  user.granted = granted;
  await user.save();

  return res.status(200).send({ success: true, message: `Owner ${user.name} has been ${granted}`, data: user });
};

////////// all properties //////////
const getAllPropertiesController = async (req, res) => {
  const properties = await propertySchema.find({}).sort({ createdAt: -1 });
  return res.status(200).send({ success: true, data: properties });
};

////////// all bookings //////////
const getAllBookingsController = async (req, res) => {
  const bookings = await bookingSchema
    .find({})
    .populate("propertyId", "propertyAddress")
    .sort({ createdAt: -1 });
  return res.status(200).send({ success: true, data: bookings });
};

module.exports = {
  getAllUsersController,
  handleStatusController,
  getAllPropertiesController,
  getAllBookingsController,
};
