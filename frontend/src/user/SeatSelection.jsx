import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../styles/seat-selection.css";

const MAX_SEATS = 8;

const categories = [
  {
    id: "silver",
    name: "Silver",
    subtitle: "Classic viewing",
    price: 180,
    rows: ["A", "B", "C"],
    type: "silver",
  },
  {
    id: "platinum",
    name: "Platinum",
    subtitle: "Premium experience",
    price: 320,
    rows: ["D", "E", "F"],
    type: "platinum",
  },
  {
    id: "recliner",
    name: "Recliner",
    subtitle: "Luxury lounge seating",
    price: 550,
    rows: ["G", "H"],
    type: "recliner",
  },
];


const theatreLayouts = {
  imax: {
    seatsPerRow: 12,
    aisleAfter: 6,
    label: "IMAX auditorium",
    booked: ["A2", "A10", "B4", "B9", "C6", "D3", "E8", "F11", "G5", "H10"],
  },
  pvr: {
    seatsPerRow: 10,
    aisleAfter: 5,
    label: "PVR auditorium",
    booked: ["A3", "A8", "B5", "C2", "C9", "D4", "E7", "F2", "G5", "H8"],
  },
  inox: {
    seatsPerRow: 8,
    aisleAfter: 4,
    label: "INOX auditorium",
    booked: ["A2", "B7", "C4", "D2", "E6", "F3", "G5", "H8"],
  },
  default: {
    seatsPerRow: 10,
    aisleAfter: 5,
    label: "Cinema auditorium",
    booked: ["A3", "B6", "C2", "D8", "E4", "F9", "G5", "H2"],
  },
};

const money = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

function SeatIcon({ recliner = false }) {
  return recliner ? (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M9 5.5C9 4.4 9.9 3.5 11 3.5H19C20.1 3.5 21 4.4 21 5.5V14H9V5.5Z"
        fill="currentColor"
      />
      <path
        d="M7 14H23L25 23C25.3 24.5 24.2 26 22.7 26H9.3C7.8 26 6.7 24.5 7 23L7 14Z"
        fill="currentColor"
      />
      <path
        d="M10 26V29M22 26V29M5 18L7 23M25 18L23 23"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  ) : (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="8" y="4" width="16" height="13" rx="4" fill="currentColor" />
      <path
        d="M6 15C6 13.9 6.9 13 8 13H24C25.1 13 26 13.9 26 15V23C26 24.1 25.1 25 24 25H8C6.9 25 6 24.1 6 23V15Z"
        fill="currentColor"
      />
      <path
        d="M10 25V28M22 25V28"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SeatSelection() {
  const location = useLocation();
  const navigate = useNavigate();

  const booking = location.state || {};
  const movie = booking.movie;
  const theatre = booking.theatre;
  const selectedDate = booking.date;
  const selectedShow = booking.show;

  const [selectedSeats, setSelectedSeats] = useState([]);
  const [notice, setNotice] = useState("");

  const theatreName =
    typeof theatre === "string"
      ? theatre
      : theatre?.name || theatre?.theatreName || "Cinema";

  const theatreLocation =
    typeof theatre === "object"
      ? theatre?.location || theatre?.address || ""
      : "";

  const theatreKey = theatreName.toLowerCase().includes("imax")
    ? "imax"
    : theatreName.toLowerCase().includes("pvr")
      ? "pvr"
      : theatreName.toLowerCase().includes("inox")
        ? "inox"
        : "default";

  const layout = theatreLayouts[theatreKey];

  const movieTitle =
    typeof movie === "string"
      ? movie
      : movie?.title || movie?.name || "Movie";

  const poster =
    typeof movie === "object"
      ? movie?.poster || movie?.image || movie?.posterUrl || ""
      : "";

  const formattedDate = (() => {
    const date = new Date(selectedDate);
    if (Number.isNaN(date.getTime())) return selectedDate;

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  })();

  const allSeats = useMemo(
    () =>
      categories.flatMap((category) =>
        category.rows.flatMap((row) =>
          Array.from({ length: layout.seatsPerRow }, (_, index) => ({
            id: `${row}${index + 1}`,
            row,
            number: index + 1,
            category: category.name,
            categoryId: category.id,
            price: category.price,
            type: category.type,
          }))
        )
      ),
    [layout.seatsPerRow]
  );

  const selectedSeatDetails = allSeats.filter((seat) =>
    selectedSeats.includes(seat.id)
  );

  const totalAmount = selectedSeatDetails.reduce(
    (total, seat) => total + seat.price,
    0
  );

  const categorySummary = categories
    .map((category) => {
      const seats = selectedSeatDetails.filter(
        (seat) => seat.categoryId === category.id
      );

      return {
        ...category,
        count: seats.length,
        amount: seats.reduce((sum, seat) => sum + seat.price, 0),
      };
    })
    .filter((category) => category.count > 0);

  const toggleSeat = (seat) => {
    if (layout.booked.includes(seat.id)) return;

    setNotice("");

    setSelectedSeats((previous) => {
      if (previous.includes(seat.id)) {
        return previous.filter((item) => item !== seat.id);
      }

      if (previous.length >= MAX_SEATS) {
        setNotice(`You can select up to ${MAX_SEATS} seats.`);
        return previous;
      }

      return [...previous, seat.id];
    });
  };

 const handleContinue = () => {
  if (!selectedSeats.length) {
    setNotice("Select at least one seat to continue.");
    return;
  }

  navigate("/payment", {
    state: {
      movie,
      theatre,
      date: selectedDate,
      show: selectedShow,
      selectedSeats,
      seatDetails: selectedSeatDetails,
      totalAmount,
    },
  });
};

  if (!movie || !theatre || !selectedDate || !selectedShow) {
    return (
      <div className="seat-invalid">
        <div className="seat-invalid-card">
          <span className="seat-invalid-icon">!</span>
          <h2>Booking details unavailable</h2>
          <p>Please select your movie, theatre and showtime first.</p>
          <button onClick={() => navigate("/")}>Back to Movies</button>
        </div>
      </div>
    );
  }

  return (
    <div className="seat-page">
      {/* Top navigation */}
      <header className="seat-header">
        <div className="seat-header-inner">
          <button
            className="seat-back-button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
          >
            ←
          </button>

          <button className="seat-brand" onClick={() => navigate("/")}>
            <span className="seat-brand-mark">i</span>
            <span>IMOVIES</span>
          </button>

          <div className="seat-progress">
            <span className="done">MOVIE</span>
            <i className="active"></i>
            <span className="current">SEATS</span>
            <i></i>
            <span>PAYMENT</span>
          </div>

          <div className="seat-secure">
            <span>⌑</span> SECURE BOOKING
          </div>
        </div>
      </header>

      {/* Compact title area */}
      <section className="seat-intro">
        <div>
          {/* <span className="seat-kicker">BOOK YOUR EXPERIENCE</span>
          <h1>Select Seats</h1>
          <p>Choose your seats and make your movie experience yours.</p> */}
        </div>

        <div className="seat-step">
          {/* <span>02</span>
          <div>
            <strong>SEAT SELECTION</strong>
            <small>Step 2 of 3</small>
          </div> */}
        </div>
      </section>

      {/* Movie and show details */}
      <section className="seat-booking-banner">
        <div className="seat-movie-info">
          <div className="seat-movie-poster">
            {poster ? (
              <img src={poster} alt={movieTitle} />
            ) : (
              <span>IM</span>
            )}
          </div>

          <div className="seat-movie-details">
            <span className="seat-info-label">NOW BOOKING</span>
            <h2>{movieTitle}</h2>
            <p>{theatreName}</p>
            {theatreLocation && <small>{theatreLocation}</small>}
          </div>
        </div>

        <div className="seat-booking-meta">
          <div>
            <span>DATE</span>
            <strong>{formattedDate}</strong>
          </div>
          <div>
            <span>SHOW TIME</span>
            <strong>{selectedShow}</strong>
          </div>
        </div>
      </section>

      <main className="seat-main-layout">
        {/* Auditorium */}
        <section className="seat-auditorium">
          <div className="auditorium-heading">
            <div>
              <span className="seat-kicker">THE AUDITORIUM</span>
              <h2>Choose your seats</h2>
              <p>{layout.label} · {layout.seatsPerRow} seats per row</p>
            </div>

            <div className="seat-counter">
              <strong>{selectedSeats.length}</strong>
              <span>of {MAX_SEATS}</span>
            </div>
          </div>

          {/* Screen */}
          <div className="screen-area">
            <div className="screen-glow"></div>
            <div className="screen-frame">
              <span>SCREEN</span>
            </div>
            <p>THIS WAY TO THE BIG SCREEN</p>
          </div>

          {/* Seat status */}
          <div className="seat-legend">
            <div><i className="legend-available"></i>Available</div>
            <div><i className="legend-selected"></i>Selected</div>
            <div><i className="legend-booked"></i>Occupied</div>
          </div>

          {/* Three categories */}
          <div className="seat-categories">
            {categories.map((category, index) => (
              <section
                className={`seat-category category-${category.id}`}
                key={category.id}
              >
                <div className="category-heading">
                  <div className="category-title">
                    <span className="category-index">0{index + 1}</span>
                    <div>
                      <h3>{category.name}</h3>
                      <p>{category.subtitle}</p>
                    </div>
                  </div>

                  <div className="category-price">
                    <strong>{money(category.price)}</strong>
                    <span>PER SEAT</span>
                  </div>
                </div>

                <div className="seat-rows">
                  {category.rows.map((row) => (
                    <div className="seat-row" key={row}>
                      <span className="row-label">{row}</span>

                      <div className="row-seats">
                        {Array.from(
                          { length: layout.seatsPerRow },
                          (_, index) => {
                            const seatId = `${row}${index + 1}`;
                            const isBooked = layout.booked.includes(seatId);
                            const isSelected = selectedSeats.includes(seatId);
                            const seat = allSeats.find(
                              (item) => item.id === seatId
                            );

                            return (
                              <button
                                key={seatId}
                                type="button"
                                className={[
                                  "cinema-seat",
                                  `seat-${category.type}`,
                                  isBooked ? "is-booked" : "",
                                  isSelected ? "is-selected" : "",
                                  index + 1 === layout.aisleAfter
                                    ? "aisle-gap"
                                    : "",
                                ].filter(Boolean).join(" ")}
                                disabled={isBooked}
                                onClick={() => toggleSeat(seat)}
                                aria-label={`${seatId}, ${category.name}, ${isBooked ? "Occupied" : isSelected ? "Selected" : "Available"}`}
                                title={`${seatId} · ${category.name} · ${money(category.price)}`}
                              >
                                <SeatIcon recliner={category.id === "recliner"} />
                                <span className="seat-hover-label">{seatId}</span>
                              </button>
                            );
                          }
                        )}
                      </div>

                      <span className="row-label">{row}</span>
                    </div>
                  ))}
                </div>

                <div className="category-footer">
                  <span>{category.rows.length} rows</span>
                  <span>{category.rows.length * layout.seatsPerRow} seats</span>
                </div>
              </section>
            ))}
          </div>

        </section>

        {/* Premium booking summary */}
        <aside className="seat-sidebar">
          <div className="seat-ticket-card">
            <div className="ticket-top">
              <div>
                <span className="seat-kicker">YOUR SELECTION</span>
                <h2>Booking details</h2>
              </div>
              <span className="ticket-icon">▤</span>
            </div>

            <div className="ticket-movie">
              <div className="ticket-poster">
                {poster ? (
                  <img src={poster} alt="" />
                ) : (
                  <span>IM</span>
                )}
              </div>
              <div>
                <strong>{movieTitle}</strong>
                <span>{theatreName}</span>
                <small>{formattedDate} <i /> {selectedShow}</small>
              </div>
            </div>

            <div className="ticket-divider">
              <span></span>
              <i></i>
              <span></span>
            </div>

            <div className="ticket-selection-heading">
              <div>
                <strong>Your seats</strong>
                <small>
                  {selectedSeats.length
                    ? `${selectedSeats.length} seat${selectedSeats.length > 1 ? "s" : ""} added`
                    : "Waiting for your selection"}
                </small>
              </div>
              <span className="ticket-count">
                {String(selectedSeats.length).padStart(2, "0")}
              </span>
            </div>

            {selectedSeats.length > 0 ? (
              <div className="ticket-selected-seats">
                {selectedSeatDetails.map((seat) => (
                  <div className="ticket-seat-chip" key={seat.id}>
                    <div className="chip-seat-icon">
                      <SeatIcon recliner={seat.type === "recliner"} />
                    </div>
                    <div className="chip-seat-info">
                      <strong>{seat.id}</strong>
                      <span>{seat.category}</span>
                    </div>
                    <strong className="chip-price">{money(seat.price)}</strong>
                    <button
                      type="button"
                      onClick={() => toggleSeat(seat)}
                      aria-label={`Remove ${seat.id}`}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="ticket-empty">
                <div className="empty-seat-art">
                  <SeatIcon />
                  <span>+</span>
                </div>
                <strong>Your seats will appear here</strong>
                <p>Tap any available seat to add it to your booking.</p>
              </div>
            )}

            <div className="ticket-divider ticket-divider-bottom">
              <span></span>
              <i></i>
              <span></span>
            </div>

            <div className="ticket-breakdown-title">
              <strong>Fare breakdown</strong>
              <span>{selectedSeats.length} tickets</span>
            </div>

            <div className="ticket-breakdown">
              {categorySummary.length ? (
                categorySummary.map((category) => (
                  <div key={category.id}>
                    <span>{category.name} × {category.count}</span>
                    <strong>{money(category.amount)}</strong>
                  </div>
                ))
              ) : (
                <div>
                  <span>Ticket amount</span>
                  <strong>—</strong>
                </div>
              )}
            </div>

            <div className="ticket-total">
              <div>
                <span>Total payable</span>
                <small>Before payment confirmation</small>
              </div>
              <strong>{money(totalAmount)}</strong>
            </div>

            {notice && (
              <div className="seat-notice" role="alert">
                <span>!</span>
                {notice}
              </div>
            )}

            <button
              className="seat-continue-btn"
              onClick={handleContinue}
              disabled={!selectedSeats.length}
            >
              <span>Continue</span>
              <i>→</i>
            </button>

            <div className="ticket-security">
              <span>⌑</span>
              Secure and seamless booking
            </div>
          </div>

        </aside>
      </main>

      <footer className="seat-footer">
        <span>© 2026 IMOVIES</span>
        <span>YOUR MOVIE. YOUR MOMENT.</span>
      </footer>
    </div>
  );
}

export default SeatSelection;