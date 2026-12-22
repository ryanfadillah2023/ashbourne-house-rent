const express = require("express");
const { rateLimit } = require("express-rate-limit");
const { authMiddleware, allowRoles } = require("../middlewares/authMiddleware");
const {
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
} = require("../controllers/userController");

const router = express.Router();

// Slows down password guessing and account spam.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many attempts, please try again in a few minutes" },
});

// Public
router.post("/register", authLimiter, registerController);
router.post("/login", authLimiter, loginController);
router.post("/logout", logoutController);
router.post("/forgotpassword", authLimiter, forgotPasswordController);
router.post("/resetpassword", authLimiter, resetPasswordController);
router.get("/properties/public", getPublicPropertiesController);

// Any logged-in user
router.get("/me", authMiddleware, meController);

// Renters only
router.get("/properties", authMiddleware, allowRoles("Renter"), getAllPropertiesController);
router.post("/bookings/:propertyid", authMiddleware, allowRoles("Renter"), bookingHandleController);
router.get("/bookings", authMiddleware, allowRoles("Renter"), getAllBookingsController);

module.exports = router;
