const express = require("express");
const { authMiddleware, allowRoles, requireGrantedOwner } = require("../middlewares/authMiddleware");
const { upload } = require("../utils/upload");
const {
  addPropertyController,
  getAllOwnerPropertiesController,
  updatePropertyController,
  deletePropertyController,
  getAllBookingsController,
  handleAllBookingstatusController,
} = require("../controllers/ownerController");

const router = express.Router();

// Every owner route needs a logged-in owner that an admin has granted.
// This runs before multer, so files from unauthorised requests are never saved.
router.use(authMiddleware, allowRoles("Owner"), requireGrantedOwner);

router.post("/properties", upload.array("propertyImages", 6), addPropertyController);
router.get("/properties", getAllOwnerPropertiesController);
router.patch("/properties/:propertyid", upload.array("propertyImages", 6), updatePropertyController);
router.delete("/properties/:propertyid", deletePropertyController);

router.get("/bookings", getAllBookingsController);
router.patch("/bookings/:bookingid/status", handleAllBookingstatusController);

module.exports = router;
