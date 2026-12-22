const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userSchema = require("../models/UserSchema");
const propertySchema = require("../models/PropertySchema");
const bookingSchema = require("../models/BookingSchema");

const SELF_REGISTER_TYPES = ["Renter", "Owner"]; // Admins are created only by the seed script
const MIN_PASSWORD_LENGTH = 8;
const RESET_TOKEN_MINUTES = 15;
const isProduction = () => process.env.NODE_ENV === "production";
// Must be switched on explicitly, so a deployment that forgets NODE_ENV never leaks reset links.
const isDevelopment = () => process.env.NODE_ENV === "development";

const cookieOptions = () => ({
  httpOnly: true,
  secure: isProduction(),
  sameSite: "strict",
  maxAge: 24 * 60 * 60 * 1000,
});

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

////////// register //////////
const registerController = async (req, res) => {
  const { name, email, password, type } = req.body ?? {};

  if (!name || !email || !password || !type) {
    return res.status(400).send({ success: false, message: "All fields are required" });
  }
  if (!SELF_REGISTER_TYPES.includes(type)) {
    return res.status(400).send({ success: false, message: "User type must be Renter or Owner" });
  }
  if (String(password).length < MIN_PASSWORD_LENGTH) {
    return res.status(400).send({
      success: false,
      message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
    });
  }

  const existsUser = await userSchema.findOne({ email: String(email).toLowerCase().trim() });
  if (existsUser) {
    return res.status(409).send({ success: false, message: "This email is already registered" });
  }

  const hashedPassword = await bcrypt.hash(String(password), 10);
  await userSchema.create({
    name,
    email,
    password: hashedPassword,
    type,
    // New owners must be approved by an admin before they can add properties.
    granted: type === "Owner" ? "ungranted" : undefined,
  });

  return res.status(201).send({
    success: true,
    message:
      type === "Owner"
        ? "Registered successfully. An admin must approve your owner account before you can add properties."
        : "Registered successfully. You can now log in.",
  });
};

////////// login //////////
const loginController = async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    return res.status(400).send({ success: false, message: "Email and password are required" });
  }

  const user = await userSchema.findOne({ email: String(email).toLowerCase().trim() }).select("+password");
  // Same message for unknown email and wrong password, so emails cannot be guessed.
  if (!user || !(await bcrypt.compare(String(password), user.password))) {
    return res.status(401).send({ success: false, message: "Invalid email or password" });
  }

  const token = jwt.sign({ id: user._id }, process.env.JWT_KEY, { expiresIn: "1d" });
  res.cookie("token", token, cookieOptions());

  return res.status(200).send({ success: true, message: "Logged in successfully", user });
};

////////// logout //////////
const logoutController = (req, res) => {
  const { maxAge, ...options } = cookieOptions();
  res.clearCookie("token", options);
  return res.status(200).send({ success: true, message: "Logged out" });
};

////////// current user //////////
const meController = (req, res) => {
  return res.status(200).send({ success: true, data: req.user });
};

////////// forgot password: step 1, create a reset link //////////
const forgotPasswordController = async (req, res) => {
  const { email } = req.body ?? {};
  if (!email) {
    return res.status(400).send({ success: false, message: "Email is required" });
  }

  const genericMessage = "If this email is registered, a password reset link has been sent.";
  const user = await userSchema.findOne({ email: String(email).toLowerCase().trim() });
  if (!user) {
    return res.status(200).send({ success: true, message: genericMessage });
  }

  const token = crypto.randomBytes(32).toString("hex");
  user.resetPasswordToken = hashToken(token);
  user.resetPasswordExpires = new Date(Date.now() + RESET_TOKEN_MINUTES * 60 * 1000);
  await user.save();

  const resetLink = `${process.env.CLIENT_URL || "http://localhost:5173"}/reset-password/${token}`;

  // There is no email service in this project, so in development the link is printed
  // on the server console and returned to the page. Outside development it is never exposed;
  // connect an email service (e.g. Nodemailer) here before deploying.
  if (isDevelopment()) console.log(`[password reset] ${user.email}: ${resetLink}`);
  return res.status(200).send({
    success: true,
    message: genericMessage,
    ...(isDevelopment() && { devResetLink: resetLink }),
  });
};

////////// forgot password: step 2, set the new password //////////
const resetPasswordController = async (req, res) => {
  const { token, password } = req.body ?? {};
  if (!token || !password) {
    return res.status(400).send({ success: false, message: "Token and new password are required" });
  }
  if (String(password).length < MIN_PASSWORD_LENGTH) {
    return res.status(400).send({
      success: false,
      message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
    });
  }

  const user = await userSchema
    .findOne({
      resetPasswordToken: hashToken(String(token)),
      resetPasswordExpires: { $gt: new Date() },
    })
    .select("+resetPasswordToken +resetPasswordExpires");

  if (!user) {
    return res.status(400).send({ success: false, message: "This reset link is invalid or has expired" });
  }

  user.password = await bcrypt.hash(String(password), 10);
  // 1 second earlier because JWT "iat" is in whole seconds; a login right after the reset must stay valid.
  user.passwordChangedAt = new Date(Date.now() - 1000);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  return res.status(200).send({ success: true, message: "Password changed successfully. Please log in." });
};

////////// properties on the public home page (no contact details or prices) //////////
const getPublicPropertiesController = async (req, res) => {
  const properties = await propertySchema
    .find({})
    .select("propertyType propertyAdType propertyAddress propertyImage amenities isAvailable createdAt")
    .sort({ createdAt: -1 });
  return res.status(200).send({ success: true, data: properties });
};

////////// all properties with full details for logged-in renters //////////
const getAllPropertiesController = async (req, res) => {
  const properties = await propertySchema.find({}).sort({ createdAt: -1 });
  return res.status(200).send({ success: true, data: properties });
};

////////// renter books a property //////////
const bookingHandleController = async (req, res) => {
  const { propertyid } = req.params;
  const { fullName, phone } = req.body ?? {};

  if (!fullName || !phone) {
    return res.status(400).send({ success: false, message: "Full name and phone number are required" });
  }

  const property = await propertySchema.findById(propertyid);
  if (!property) {
    return res.status(404).send({ success: false, message: "Property not found" });
  }
  if (property.isAvailable !== "Available") {
    return res.status(400).send({ success: false, message: "This property is not available" });
  }

  const alreadyRequested = await bookingSchema.exists({
    propertyId: property._id,
    userId: req.user._id,
    bookingStatus: "pending",
  });
  if (alreadyRequested) {
    return res
      .status(409)
      .send({ success: false, message: "You already have a pending booking for this property" });
  }

  await bookingSchema.create({
    propertyId: property._id,
    ownerId: property.ownerId, // taken from the property, not from the request
    userId: req.user._id,
    userName: fullName,
    phone,
    bookingStatus: "pending",
  });

  return res
    .status(201)
    .send({ success: true, message: "Booking request sent. The owner will review it." });
};

////////// bookings of the logged-in renter //////////
const getAllBookingsController = async (req, res) => {
  const bookings = await bookingSchema
    .find({ userId: req.user._id })
    .populate("propertyId", "propertyAddress propertyType propertyAdType propertyAmt")
    .sort({ createdAt: -1 });
  return res.status(200).send({ success: true, data: bookings });
};

module.exports = {
  registerController,
  loginController,
  logoutController,
  meController,
  forgotPasswordController,
  resetPasswordController,
  getPublicPropertiesController,
  getAllPropertiesController,
  bookingHandleController,
  getAllBookingsController,
};
