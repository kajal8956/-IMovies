
const express = require("express");
const router = express.Router();

const adminMiddleware = require("../middleware/adminMiddleware");

const {
  getDashboardStats,
  getAllMovies,
  addMovie,
  updateMovie,
  deleteMovie,
  getAllBookings,
  updateBookingStatus,
  getAllUsers,
} = require("../controllers/adminController");

// All routes below require admin authentication
router.use(adminMiddleware);

// Dashboard
router.get("/stats", getDashboardStats);

// Movie Management
router.get("/movies", getAllMovies);
router.post("/movies", addMovie);
router.put("/movies/:id", updateMovie);
router.delete("/movies/:id", deleteMovie);

// Booking Management
router.get("/bookings", getAllBookings);
router.put("/bookings/:id/status", updateBookingStatus);

// User Management
router.get("/users", getAllUsers);

module.exports = router;