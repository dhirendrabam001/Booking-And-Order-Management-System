const express = require("express");

const { auth } = require("../middleware/auth.middleware");
const authorizeRoles = require("../middleware/role.middleware");
const {
  createBooking,
  getMyBookings,
  getMyBookingById,
  cancelMyBooking,
  getAllBookings,
  getBookingById,
  updateBookingStatus,
} = require("../controllers/booking.controllers");
const router = express.Router();

// All booking routes require authentication
router.use(auth);

// Customer routes
router.post("/", authorizeRoles("customer"), createBooking);

router.get("/my-bookings", authorizeRoles("customer"), getMyBookings);

router.get("/my-bookings/:id", authorizeRoles("customer"), getMyBookingById);

router.patch(
  "/my-bookings/:id/cancel",
  authorizeRoles("customer"),
  cancelMyBooking,
);

// Admin routes
router.get("/admin/all", authorizeRoles("admin"), getAllBookings);

router.get("/admin/:id", authorizeRoles("admin"), getBookingById);

router.patch("/admin/:id/status", authorizeRoles("admin"), updateBookingStatus);

module.exports = router;
