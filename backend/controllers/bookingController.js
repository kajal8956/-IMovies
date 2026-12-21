
const db = require("../config/db");
const crypto = require("crypto");

// ==========================================
// CREATE BOOKING
// ==========================================

exports.createBooking = async (req, res) => {
  let connection;
  let transactionStarted = false;

  try {
    const {
      movieId,
      movieTitle,
      moviePoster,
      theatreName,
      bookingDate,
      showTime,
      selectedSeats,
      ticketAmount,
      convenienceFee,
      totalAmount,
      transactionId,
      paymentMethod,
    } = req.body;

    // Validate required fields
    if (
      !movieTitle ||
      !theatreName ||
      !bookingDate ||
      !showTime ||
      !Array.isArray(selectedSeats) ||
      selectedSeats.length === 0 ||
      !transactionId ||
      !paymentMethod
    ) {
      return res.status(400).json({
        success: false,
        message: "Incomplete booking details.",
      });
    }

    // Validate date
    if (!/^\d{4}-\d{2}-\d{2}$/.test(bookingDate)) {
      return res.status(400).json({
        success: false,
        message: "Booking date must be in YYYY-MM-DD format.",
      });
    }

    // Validate seats and ticket prices
    const tickets = selectedSeats.map((seat) => {
      const seatNumber =
        typeof seat === "string"
          ? seat
          : seat.seatNumber || seat.seat;

      const seatType =
        typeof seat === "string"
          ? "Standard"
          : seat.seatType || seat.type || "Standard";

      const price = Number(
        typeof seat === "string"
          ? req.body.ticketPrice
          : seat.ticketPrice ?? seat.price ?? req.body.ticketPrice
      );

      if (
        !seatNumber ||
        !Number.isFinite(price) ||
        price <= 0
      ) {
        throw new Error("Invalid seat details or ticket price.");
      }

      return {
        seatNumber: String(seatNumber),
        seatType: String(seatType),
        price,
      };
    });

    // Prevent duplicate seats in one booking
    const seatNumbers = tickets.map((ticket) => ticket.seatNumber);

    if (new Set(seatNumbers).size !== seatNumbers.length) {
      return res.status(400).json({
        success: false,
        message: "Duplicate seats are not allowed.",
      });
    }

    // Calculate ticket amount
    const calculatedAmount = Number(
      tickets
        .reduce((sum, ticket) => sum + ticket.price, 0)
        .toFixed(2)
    );

    const expectedTicketAmount = Number(ticketAmount);
    const fee = Number(convenienceFee);
    const payableAmount = Number(totalAmount);

    // Validate all amounts
    if (
      !Number.isFinite(expectedTicketAmount) ||
      !Number.isFinite(fee) ||
      !Number.isFinite(payableAmount) ||
      expectedTicketAmount <= 0 ||
      fee < 0 ||
      payableAmount <= 0 ||
      Math.abs(calculatedAmount - expectedTicketAmount) > 0.01 ||
      Math.abs(calculatedAmount + fee - payableAmount) > 0.01
    ) {
      return res.status(400).json({
        success: false,
        message: "Booking amount does not match ticket prices.",
      });
    }

    // Generate booking reference
    const bookingReference =
      "IMV" + crypto.randomBytes(8).toString("hex").toUpperCase();

    connection = await db.getConnection();

    await connection.beginTransaction();
    transactionStarted = true;

    // Check duplicate transaction
    const [existingPayment] = await connection.execute(
      "SELECT id FROM payments WHERE transaction_id = ?",
      [transactionId]
    );

    if (existingPayment.length > 0) {
      await connection.rollback();
      transactionStarted = false;

      return res.status(409).json({
        success: false,
        message: "This transaction has already been used.",
      });
    }

    // Save booking
    const [bookingResult] = await connection.execute(
      `INSERT INTO bookings
      (
        booking_reference,
        user_id,
        movie_id,
        movie_title,
        movie_poster,
        theatre_name,
        booking_date,
        show_time,
        total_tickets,
        total_amount,
        booking_status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')`,
      [
        bookingReference,
        req.user.id,
        movieId || null,
        movieTitle,
        moviePoster || null,
        theatreName,
        bookingDate,
        showTime,
        tickets.length,
        payableAmount,
      ]
    );

    const bookingId = bookingResult.insertId;

    // Save individual tickets
    for (const ticket of tickets) {
      const ticketId =
        "IMVT" + crypto.randomBytes(8).toString("hex").toUpperCase();

      await connection.execute(
        `INSERT INTO booking_tickets
        (
          booking_id,
          ticket_id,
          seat_number,
          seat_type,
          ticket_price,
          ticket_status
        )
        VALUES (?, ?, ?, ?, ?, 'valid')`,
        [
          bookingId,
          ticketId,
          ticket.seatNumber,
          ticket.seatType,
          ticket.price,
        ]
      );
    }

    // Save payment
    await connection.execute(
      `INSERT INTO payments
      (
        booking_id,
        transaction_id,
        payment_method,
        amount,
        payment_status,
        paid_at
      )
      VALUES (?, ?, ?, ?, 'success', NOW())`,
      [
        bookingId,
        transactionId,
        paymentMethod,
        payableAmount,
      ]
    );

    await connection.commit();
    transactionStarted = false;

    return res.status(201).json({
      success: true,
      message: "Booking saved successfully!",
      booking: {
        id: bookingId,
        bookingReference,
        userId: req.user.id,
        movieId: movieId || null,
        movieTitle,
        moviePoster: moviePoster || null,
        theatreName,
        bookingDate,
        showTime,
        totalTickets: tickets.length,
        ticketAmount: calculatedAmount,
        convenienceFee: fee,
        totalAmount: payableAmount,
        selectedSeats: tickets,
        transactionId,
        paymentMethod,
        bookingStatus: "confirmed",
        paymentStatus: "success",
      },
    });

  } catch (error) {
    if (connection && transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Booking Rollback Error:", rollbackError);
      }
    }

    console.error("Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Booking could not be saved.",
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
};


// ==========================================
// GET ALL BOOKINGS OF LOGGED-IN USER
// ==========================================

exports.getMyBookings = async (req, res) => {
  try {
    const [bookings] = await db.execute(
      `SELECT
        b.*,
        p.transaction_id,
        p.payment_method,
        p.payment_status,
        p.paid_at
      FROM bookings b
      LEFT JOIN payments p ON b.id = p.booking_id
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC`,
      [req.user.id]
    );

    return res.status(200).json({
      success: true,
      bookings,
    });

  } catch (error) {
    console.error("Get Bookings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch bookings.",
    });
  }
};


// ==========================================
// GET SINGLE BOOKING WITH TICKETS
// ==========================================

exports.getBookingByReference = async (req, res) => {
  try {
    const { bookingReference } = req.params;

    const [bookings] = await db.execute(
      `SELECT
        b.*,
        p.transaction_id,
        p.payment_method,
        p.payment_status,
        p.paid_at
      FROM bookings b
      LEFT JOIN payments p ON b.id = p.booking_id
      WHERE b.booking_reference = ?
      AND b.user_id = ?`,
      [bookingReference, req.user.id]
    );

    if (bookings.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    const booking = bookings[0];

    const [tickets] = await db.execute(
      `SELECT
        ticket_id,
        seat_number,
        seat_type,
        ticket_price,
        ticket_status
      FROM booking_tickets
      WHERE booking_id = ?
      ORDER BY id ASC`,
      [booking.id]
    );

    return res.status(200).json({
      success: true,
      booking: {
        ...booking,
        tickets,
      },
    });

  } catch (error) {
    console.error("Get Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch booking details.",
    });
  }
};