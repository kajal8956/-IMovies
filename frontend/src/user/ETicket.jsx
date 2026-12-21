
import { useLocation, useNavigate } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import "../styles/eticket.css";

const money = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

function ETicket() {
  const location = useLocation();
  const navigate = useNavigate();

  const booking = location.state || {};

  const {
    movie,
    theatre,
    date,
    show,
    selectedSeats = [],
    seatDetails = [],
    transactionId,
    finalAmount = 0,
  } = booking;

  const movieTitle =
    typeof movie === "string"
      ? movie
      : movie?.title || movie?.name || "Movie";

  const poster =
    typeof movie === "object"
      ? movie?.poster || movie?.image || movie?.posterUrl || ""
      : "";

  const theatreName =
    typeof theatre === "string"
      ? theatre
      : theatre?.name || theatre?.theatreName || "Cinema";

  const formattedDate = (() => {
    const parsed = new Date(date);

    if (!date || Number.isNaN(parsed.getTime())) {
      return date || "Selected date";
    }

    return parsed.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  })();

  const getSeatLabel = (seat, index) => {
    if (typeof seat === "object") {
      return (
        seat?.id ||
        seat?.seatNumber ||
        seat?.number ||
        `Seat ${index + 1}`
      );
    }

    return seat;
  };

  const getSeatDetail = (seat, index) => {
    const seatId = getSeatLabel(seat, index);

    return (
      seatDetails.find(
        (item) =>
          String(item?.id) === String(seatId) ||
          String(item?.seatNumber) === String(seatId) ||
          String(item?.number) === String(seatId)
      ) || (typeof seat === "object" ? seat : null)
    );
  };

  const hasBooking =
    movie &&
    theatre &&
    date &&
    show &&
    selectedSeats.length > 0;

  const ticketCount = selectedSeats.length;

  const perTicketAmount = ticketCount
    ? Number(finalAmount || 0) / ticketCount
    : 0;

  const bookingReference = transactionId || "IMVBOOKING";

  const handlePrint = () => {
    window.print();
  };

  if (!hasBooking) {
    return (
      <div className="eticket-empty">
        <div className="eticket-empty-icon">!</div>
        <span className="eticket-eyebrow">IMOVIES E-TICKETS</span>
        <h2>Ticket information unavailable</h2>
        <p>
          We couldn't find your booking details. Please complete
          your booking to view your tickets.
        </p>
        <button onClick={() => navigate("/user-home")}>
          Back to Home <span>→</span>
        </button>
      </div>
    );
  }

  return (
    <div className="eticket-page">
      {/* Navbar */}
      <header className="eticket-header">
        <div className="eticket-header-inner">
          <button
            className="eticket-brand"
            onClick={() => navigate("/user-home")}
          >
            <span className="eticket-brand-icon">i</span>
            IMOVIES
          </button>

          <div className="eticket-nav-label">
            <span className="eticket-nav-dot" />
            MY BOOKINGS
          </div>

          <button
            className="eticket-home-link"
            onClick={() => navigate("/user-home")}
          >
            Home <span>→</span>
          </button>
        </div>
      </header>

      <main className="eticket-container">
        {/* Page heading */}
        <section className="eticket-page-heading">
          <div>
            <span className="eticket-eyebrow">
              YOUR CINEMA EXPERIENCE
            </span>
            <h1>My <span>Tickets.</span></h1>
            <p>
              Your seats are reserved. Keep your ticket ready at the cinema.
            </p>
          </div>

          <div className="eticket-booking-count">
            <span>BOOKED</span>
            <strong>{String(ticketCount).padStart(2, "0")}</strong>
            <small>{ticketCount === 1 ? "TICKET" : "TICKETS"}</small>
          </div>
        </section>

        {/* Ticket section */}
        <section className="eticket-section">
          <div className="eticket-section-heading">
            <div>
              <span className="eticket-eyebrow">BOOKING DETAILS</span>
              <h2>Your E-Tickets</h2>
            </div>

            <button
              className="eticket-print-button"
              onClick={handlePrint}
            >
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M7 14h10v7H7z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
              </svg>
              Print Tickets
            </button>
          </div>

          <div className="eticket-list">
            {selectedSeats.map((seat, index) => {
              const seatLabel = getSeatLabel(seat, index);
              const detail = getSeatDetail(seat, index);

              const ticketId = `${bookingReference}-${String(
                index + 1
              ).padStart(2, "0")}`;

              const qrValue = [
                "IMOVIES E-TICKET",
                `Ticket ID: ${ticketId}`,
                `Movie: ${movieTitle}`,
                `Cinema: ${theatreName}`,
                `Date: ${formattedDate}`,
                `Show: ${show}`,
                `Seat: ${seatLabel}`,
              ].join(" | ");

              return (
                <article
                  className="eticket-card"
                  key={`${seatLabel}-${index}`}
                >
                  {/* Main ticket */}
                  <div className="eticket-main">
                    <div className="eticket-card-top">
                      <div className="eticket-card-brand">
                        <span className="eticket-mini-logo">i</span>
                        <span>IMOVIES</span>
                      </div>

                      <div className="eticket-confirmed">
                        <span>✓</span> BOOKING CONFIRMED
                      </div>
                    </div>

                    <div className="eticket-movie-area">
                      <div className="eticket-poster">
                        {poster ? (
                          <img src={poster} alt={movieTitle} />
                        ) : (
                          <div className="eticket-poster-fallback">
                            <strong>IM</strong>
                            <span>IMOVIES</span>
                          </div>
                        )}
                      </div>

                      <div className="eticket-movie-info">
                        <span className="eticket-ticket-type">
                          ADMIT ONE <span>•</span> MOVIE TICKET
                        </span>

                        <h2>{movieTitle}</h2>
                        <p className="eticket-theatre">
                          <span>⌖</span> {theatreName}
                        </p>

                        <div className="eticket-info-grid">
                          <div className="eticket-info-item">
                            <span>DATE</span>
                            <strong>{formattedDate}</strong>
                          </div>

                          <div className="eticket-info-item">
                            <span>SHOW TIME</span>
                            <strong>{show}</strong>
                          </div>

                          <div className="eticket-info-item">
                            <span>SEAT NUMBER</span>
                            <strong className="eticket-seat">
                              {seatLabel}
                            </strong>
                          </div>

                          <div className="eticket-info-item">
                            <span>SEAT TYPE</span>
                            <strong>
                              {detail?.category || detail?.type || "Standard"}
                            </strong>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="eticket-main-footer">
                      <div>
                        <span>TICKET REFERENCE</span>
                        <strong>{ticketId}</strong>
                      </div>

                      <div className="eticket-price">
                        <span>TICKET PRICE</span>
                        <strong>{money(perTicketAmount)}</strong>
                      </div>
                    </div>
                  </div>

                  {/* QR ticket stub */}
                  <aside className="eticket-stub">
                    <div className="eticket-stub-heading">
                      <span>ENTRY PASS</span>
                      <strong>
                        {String(index + 1).padStart(2, "0")}
                        <small>/{String(ticketCount).padStart(2, "0")}</small>
                      </strong>
                    </div>

                    <div className="eticket-qr-box">
                      <QRCodeSVG
                        value={qrValue}
                        size={104}
                        level="M"
                        includeMargin={true}
                        bgColor="#ffffff"
                        fgColor="#111111"
                      />
                    </div>

                    <span className="eticket-qr-caption">
                      SCAN FOR TICKET DETAILS
                    </span>

                    <div className="eticket-stub-seat">
                      <span>YOUR SEAT</span>
                      <strong>{seatLabel}</strong>
                    </div>

                    <div className="eticket-stub-bottom">
                      <span>ENJOY THE SHOW</span>
                      <strong>IM.</strong>
                    </div>
                  </aside>
                </article>
              );
            })}
          </div>
        </section>

        {/* Bottom section */}
        <section className="eticket-bottom">
          <div className="eticket-bottom-message">
            <span className="eticket-bottom-icon">✦</span>
            <div>
              <strong>Lights. Camera. Action.</strong>
              <p>Thank you for choosing IMovies.</p>
            </div>
          </div>

          <button
            className="eticket-home-button"
            onClick={() => navigate("/user-home")}
          >
            Explore Movies <span>→</span>
          </button>
        </section>
      </main>

      <footer className="eticket-footer">
        © 2026 IMovies. All rights reserved.
      </footer>
    </div>
  );
}

export default ETicket;