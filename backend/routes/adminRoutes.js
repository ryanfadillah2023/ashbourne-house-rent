const express = require("express");
const { authMiddleware, allowRoles } = require("../middlewares/authMiddleware");
const {
  getAllUsersController,
  handleStatusController,
  getAllPropertiesController,
  getAllBookingsController,
} = require("../controllers/adminController");

const router = express.Router();

// Every admin route needs a logged-in admin.
router.use(authMiddleware, allowRoles("Admin"));

router.get("/users", getAllUsersController);
router.patch("/users/:userid/grant", handleStatusController);
router.get("/properties", getAllPropertiesController);
router.get("/bookings", getAllBookingsController);

module.exports = router;
