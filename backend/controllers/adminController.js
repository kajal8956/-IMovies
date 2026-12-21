
const db = require("../config/db");

// ==========================================
// DASHBOARD STATISTICS
// ==========================================

exports.getDashboardStats = async (req, res) => {
  try {
    const [[users]] = await db.query(
      "SELECT COUNT(*) AS totalUsers FROM users WHERE role = 'user'"
    );

    const [[movies]] = await db.query(
      "SELECT COUNT(*) AS totalMovies FROM movies"
    );

    const [[bookings]] = await db.query(
      "SELECT COUNT(*) AS totalBookings FROM bookings"
    );

    const [[pending]] = await db.query(
      "SELECT COUNT(*) AS pendingBookings FROM bookings WHERE booking_status = 'pending'"
    );

    const [[revenue]] = await db.query(
      "SELECT COALESCE(SUM(amount), 0) AS totalRevenue FROM payments WHERE payment_status = 'success'"
    );

    res.json({
      success: true,
      stats: {
        totalUsers: users.totalUsers,
        totalMovies: movies.totalMovies,
        totalBookings: bookings.totalBookings,
        pendingBookings: pending.pendingBookings,
        totalRevenue: Number(revenue.totalRevenue),
      },
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load dashboard statistics.",
    });
  }
};

// ==========================================
// GET ALL MOVIES
// ==========================================

exports.getAllMovies = async (req, res) => {
  try {
    const [movies] = await db.query(
      "SELECT * FROM movies ORDER BY created_at DESC"
    );

    res.json({
      success: true,
      movies,
    });
  } catch (error) {
    console.error("Get Movies Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch movies.",
    });
  }
};

// ==========================================
// ADD MOVIE
// ==========================================

exports.addMovie = async (req, res) => {
  try {
    const {
      title,
      description,
      poster_url,
      trailer_url,
      language,
      genre,
      release_year,
      duration,
      certificate,
      category,
      ticket_price,
    } = req.body;

    if (!title || !language || !genre || ticket_price === undefined) {
      return res.status(400).json({
        success: false,
        message: "Title, language, genre and ticket price are required.",
      });
    }

    const price = Number(ticket_price);

    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid ticket price.",
      });
    }

    await db.query(
      `INSERT INTO movies
      (title, description, poster_url, trailer_url, language,
       genre, release_year, duration, certificate, category, ticket_price)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title.trim(),
        description || null,
        poster_url || null,
        trailer_url || null,
        language,
        genre,
        release_year || null,
        duration || null,
        certificate || null,
        category || "POPULAR",
        price,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Movie added successfully.",
    });
  } catch (error) {
    console.error("Add Movie Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to add movie.",
    });
  }
};

// ==========================================
// UPDATE MOVIE
// ==========================================

exports.updateMovie = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      title,
      description,
      poster_url,
      trailer_url,
      language,
      genre,
      release_year,
      duration,
      certificate,
      category,
      ticket_price,
      movie_status,
    } = req.body;

    if (!title || !language || !genre || ticket_price === undefined) {
      return res.status(400).json({
        success: false,
        message: "Required movie details are missing.",
      });
    }

    const price = Number(ticket_price);

    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid ticket price.",
      });
    }

    if (!["active", "inactive"].includes(movie_status || "active")) {
      return res.status(400).json({
        success: false,
        message: "Invalid movie status.",
      });
    }

    const [result] = await db.query(
      `UPDATE movies SET
      title = ?, description = ?, poster_url = ?, trailer_url = ?,
      language = ?, genre = ?, release_year = ?, duration = ?,
      certificate = ?, category = ?, ticket_price = ?, movie_status = ?
      WHERE id = ?`,
      [
        title.trim(),
        description || null,
        poster_url || null,
        trailer_url || null,
        language,
        genre,
        release_year || null,
        duration || null,
        certificate || null,
        category || "POPULAR",
        price,
        movie_status || "active",
        id,
      ]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Movie not found.",
      });
    }

    res.json({
      success: true,
      message: "Movie updated successfully.",
    });
  } catch (error) {
    console.error("Update Movie Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update movie.",
    });
  }
};

// ==========================================
// DELETE MOVIE
// ==========================================

exports.deleteMovie = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM movies WHERE id = ?",
      [id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Movie not found.",
      });
    }

    res.json({
      success: true,
      message: "Movie deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Movie Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete movie. It may be linked to existing records.",
    });
  }
};

// ==========================================
// GET ALL BOOKINGS
// ==========================================

exports.getAllBookings = async (req, res) => {
  try {
    const [bookings] = await db.query(
      `SELECT
        b.*,
        u.full_name,
        u.email,
        p.transaction_id,
        p.payment_method,
        p.payment_status,
        p.paid_at
      FROM bookings b
      LEFT JOIN users u ON b.user_id = u.id
      LEFT JOIN payments p ON b.id = p.booking_id
      ORDER BY b.created_at DESC`
    );

    res.json({
      success: true,
      bookings,
    });
  } catch (error) {
    console.error("Get Bookings Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch bookings.",
    });
  }
};

// ==========================================
// UPDATE BOOKING STATUS / REFUND
// ==========================================

exports.updateBookingStatus = async (req, res) => {
  let connection;

  try {
    const { id } = req.params;
    const { status, refund = false } = req.body;

    if (!["confirmed", "cancelled"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be confirmed or cancelled.",
      });
    }

    if (typeof refund !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Refund must be true or false.",
      });
    }

    if (refund && status !== "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Refund is only available when cancelling a booking.",
      });
    }

    connection = await db.getConnection();

    await connection.beginTransaction();

    // Lock booking and payment records
    const [bookings] = await connection.query(
      `SELECT
        b.id,
        b.booking_status,
        p.payment_status
      FROM bookings b
      LEFT JOIN payments p ON p.booking_id = b.id
      WHERE b.id = ?
      FOR UPDATE`,
      [id]
    );

    if (!bookings.length) {
      await connection.rollback();

      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    const booking = bookings[0];

    if (booking.booking_status === "cancelled") {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message: "This booking is already cancelled.",
      });
    }

    // Confirm only pending bookings
    if (
      status === "confirmed" &&
      booking.booking_status !== "pending"
    ) {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message: "Only pending bookings can be confirmed.",
      });
    }

    // Update booking status
    await connection.query(
      "UPDATE bookings SET booking_status = ? WHERE id = ?",
      [status, id]
    );

    let refundRecorded = false;

    if (status === "confirmed") {
      await connection.query(
        `UPDATE booking_tickets
         SET ticket_status = 'valid'
         WHERE booking_id = ? AND ticket_status = 'pending'`,
        [id]
      );
    }

    if (status === "cancelled") {
      await connection.query(
        `UPDATE booking_tickets
         SET ticket_status = 'cancelled'
         WHERE booking_id = ?
         AND ticket_status IN ('pending', 'valid')`,
        [id]
      );

      // Record refund only when payment was successful
      if (refund) {
        if (booking.payment_status !== "success") {
          await connection.rollback();

          return res.status(400).json({
            success: false,
            message: "Refund cannot be recorded because payment is not successful.",
          });
        }

        const [paymentResult] = await connection.query(
          `UPDATE payments
           SET payment_status = 'refunded'
           WHERE booking_id = ? AND payment_status = 'success'`,
          [id]
        );

        if (!paymentResult.affectedRows) {
          await connection.rollback();

          return res.status(400).json({
            success: false,
            message: "Unable to record refund.",
          });
        }

        refundRecorded = true;
      }
    }

    await connection.commit();

    res.json({
      success: true,
      refundRecorded,
      message:
        status === "confirmed"
          ? "Booking confirmed successfully."
          : refundRecorded
            ? "Booking cancelled and refund status recorded successfully."
            : "Booking cancelled successfully.",
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Update Booking Status Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update booking status.",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// ==========================================
// GET ALL USERS
// ==========================================

exports.getAllUsers = async (req, res) => {
  try {
    const [users] = await db.query(
      `SELECT id, full_name, email, role, created_at
       FROM users
       WHERE role = 'user'
       ORDER BY created_at DESC`
    );

    res.json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("Get Users Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch users.",
    });
  }
};