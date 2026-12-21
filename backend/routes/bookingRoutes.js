
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createBooking,
  getMyBookings,
  getBookingByReference,
} = require("../controllers/bookingController");

// All routes require user authentication
router.post("/", authMiddleware, createBooking);

router.get("/my-bookings", authMiddleware, getMyBookings);

router.get("/:bookingReference", authMiddleware, getBookingByReference);

module.exports = router;