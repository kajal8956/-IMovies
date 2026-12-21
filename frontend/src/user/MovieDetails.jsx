
import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../styles/movie-details.css";

const defaultMovie = {
  title: "Interstellar",
  tagline: "Mankind was born on Earth. It was never meant to die here.",
  description:
    "With Earth becoming increasingly uninhabitable, a team of explorers undertakes the most important mission in human history: traveling beyond this galaxy to discover whether mankind has a future among the stars.",
  genre: "Sci-Fi · Adventure · Drama",
  duration: "2h 49m",
  language: "English",
  certificate: "UA 13+",
  releaseDate: "7 November 2014",
  rating: "8.7",
  director: "Christopher Nolan",
  cast: ["Matthew McConaughey", "Anne Hathaway", "Jessica Chastain"],
};

const theatres = [
  {
    id: 1,
    name: "IMAX Cinemas",
    location: "City Centre Mall",
    format: "IMAX · Dolby Atmos",
    price: 280,
    showtimes: ["10:30 AM", "01:45 PM", "05:15 PM", "09:00 PM"],
  },
  {
    id: 2,
    name: "PVR Cinemas",
    location: "Grand Plaza",
    format: "PVR · 4K Projection",
    price: 220,
    showtimes: ["11:00 AM", "02:30 PM", "06:00 PM", "09:30 PM"],
  },
  {
    id: 3,
    name: "INOX Movies",
    location: "Downtown Avenue",
    format: "INOX · Laser Projection",
    price: 190,
    showtimes: ["10:00 AM", "01:15 PM", "04:30 PM", "08:15 PM"],
  },
];

function Icon({ name, size = 18 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  const paths = {
    back: <><path d="m15 18-6-6 6-6" /><path d="M20 12H9" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    map: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    ticket: <><path d="M3 8a2 2 0 0 0 0 4v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4a2 2 0 0 0 0-4V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2Z" /><path d="M13 5v2m0 4v2m0 4v2" /></>,
    star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />,
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    play: <path d="m9 6 10 6-10 6V6Z" />,
  };

  return <svg {...common}>{paths[name] || null}</svg>;
}

function getDates() {
  return Array.from({ length: 5 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index);

    return {
      value: [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-"),
      day: date.toLocaleDateString("en-IN", { weekday: "short" }),
      number: date.getDate(),
      month: date.toLocaleDateString("en-IN", { month: "short" }),
      full: date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    };
  });
}

export default function MovieDetails() {
  const location = useLocation();
  const navigate = useNavigate();

  const movie = location.state?.movie || defaultMovie;
  const dates = useMemo(() => getDates(), []);

  const [selectedDate, setSelectedDate] = useState(dates[0].value);
  const [selectedTheatre, setSelectedTheatre] = useState(theatres[0].id);
  const [selectedShow, setSelectedShow] = useState("");

  const activeTheatre = theatres.find(
    (theatre) => theatre.id === selectedTheatre
  );

  const movieTitle = movie.title || movie.name || defaultMovie.title;
  const poster =
    movie.poster || movie.image || movie.posterUrl || "";
  const backdrop =
    movie.backdrop || movie.banner || movie.backdropUrl || poster;

  const selectedDateInfo = dates.find(
    (date) => date.value === selectedDate
  );

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setSelectedShow("");
  };

  const handleTheatreChange = (theatreId) => {
    setSelectedTheatre(theatreId);
    setSelectedShow("");
  };

  const handleContinue = () => {
    if (!selectedShow || !activeTheatre) return;

    navigate("/seats", {
      state: {
        movie,
        theatre: activeTheatre,
        date: selectedDate,
        show: selectedShow,
      },
    });
  };

  return (
    <main className="movie-details-page">
      <header className="md-topbar">
        <button
          className="md-back-button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
        >
          <Icon name="back" size={20} />
        </button>

        <button
          className="md-brand"
          onClick={() => navigate("/")}
          aria-label="IMovies home"
        >
          I<span>MOVIES</span><i>.</i>
        </button>

        <div className="md-topbar-right">
          <span className="md-topbar-line" />
          <span>MOVIE EXPERIENCE</span>
        </div>
      </header>

      <section className="md-hero">
        {backdrop && (
          <div
            className="md-hero-backdrop"
            style={{ backgroundImage: `url("${backdrop}")` }}
          />
        )}
        <div className="md-hero-overlay" />
        <div className="md-hero-grain" />

        <div className="md-hero-inner">
          <div className="md-breadcrumb">
            <button onClick={() => navigate("/")}>HOME</button>
            <span>/</span>
            <span>MOVIE DETAILS</span>
          </div>

          <div className="md-hero-main">
            <div className="md-poster-frame">
              {poster ? (
                <img src={poster} alt={`${movieTitle} poster`} />
              ) : (
                <div className="md-poster-placeholder">
                  <span>IMOVIES</span>
                  <strong>{movieTitle}</strong>
                  <small>NOW SHOWING</small>
                </div>
              )}
              <span className="md-poster-label">FEATURED FILM</span>
            </div>

            <div className="md-hero-info">
              <div className="md-eyebrow">
                <span className="md-eyebrow-dot" />
                NOW SHOWING
              </div>

              <h1>{movieTitle}</h1>
              <p className="md-tagline">
                {movie.tagline || defaultMovie.tagline}
              </p>

              <div className="md-rating-row">
                <span className="md-rating">
                  <Icon name="star" size={16} />
                  {movie.rating || defaultMovie.rating}
                </span>
                <span className="md-rating-caption">IMDb RATING</span>
                <span className="md-rating-divider" />
                <span className="md-certificate">
                  {movie.certificate || defaultMovie.certificate}
                </span>
              </div>

              <div className="md-meta-row">
                <span>{movie.genre || defaultMovie.genre}</span>
                <i />
                <span>
                  <Icon name="clock" size={15} />
                  {movie.duration || defaultMovie.duration}
                </span>
                <i />
                <span>{movie.language || defaultMovie.language}</span>
              </div>

              <div className="md-hero-actions">
                <button
                  className="md-primary-button"
                  onClick={() =>
                    document
                      .getElementById("md-booking")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                >
                  <Icon name="ticket" size={17} />
                  Book Tickets
                  <Icon name="arrow" size={17} />
                </button>

                <span className="md-hero-note">
                  <span /> Select your preferred show
                </span>
              </div>
            </div>
          </div>

          <div className="md-hero-bottom">
            <span>THE BIG SCREEN EXPERIENCE</span>
            <span>01 — 04</span>
          </div>
        </div>
      </section>

      <section className="md-content">
        <div className="md-content-heading">
          <div>
            <span className="md-section-kicker">DISCOVER THE FILM</span>
            <h2>Behind the <span>story.</span></h2>
          </div>
          <span className="md-heading-index">01 / MOVIE OVERVIEW</span>
        </div>

        <div className="md-overview-grid">
          <article className="md-story-card">
            <div className="md-card-topline">
              <span>THE STORY</span>
              <span>01</span>
            </div>
            <h3>A cinematic experience worth watching.</h3>
            <p>
              {movie.description || defaultMovie.description}
            </p>

            <div className="md-story-footer">
              <span className="md-story-accent" />
              <span>EXPERIENCE IT ON THE BIG SCREEN</span>
            </div>
          </article>

          <div className="md-info-column">
            <div className="md-info-card">
              <span className="md-info-label">RELEASE DATE</span>
              <strong>{movie.releaseDate || defaultMovie.releaseDate}</strong>
            </div>
            <div className="md-info-card">
              <span className="md-info-label">DIRECTOR</span>
              <strong>{movie.director || defaultMovie.director}</strong>
            </div>
            <div className="md-info-card">
              <span className="md-info-label">LANGUAGE</span>
              <strong>{movie.language || defaultMovie.language}</strong>
            </div>
            <div className="md-info-card">
              <span className="md-info-label">DURATION</span>
              <strong>{movie.duration || defaultMovie.duration}</strong>
            </div>
          </div>
        </div>

        <div className="md-cast-section">
          <div>
            <span className="md-section-kicker">THE PEOPLE BEHIND IT</span>
            <h3>Cast & <span>crew.</span></h3>
          </div>

          <div className="md-cast-list">
            {(movie.cast || defaultMovie.cast).map((person, index) => (
              <div className="md-cast-item" key={`${person}-${index}`}>
                <span className="md-cast-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <strong>{person}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="md-booking-section" id="md-booking">
        <div className="md-booking-shell">
          <div className="md-booking-heading">
            <div>
              <span className="md-section-kicker">MAKE IT A MOVIE NIGHT</span>
              <h2>Book your <span>tickets.</span></h2>
              <p>Choose a date, cinema and showtime to continue.</p>
            </div>
            <div className="md-booking-step">
              <span>STEP</span>
              <strong>01</strong>
              <span>OF 02</span>
            </div>
          </div>

          <div className="md-booking-layout">
            <div className="md-booking-main">
              <div className="md-booking-block">
                <div className="md-block-heading">
                  <div className="md-block-icon">
                    <Icon name="calendar" size={19} />
                  </div>
                  <div>
                    <h3>Select a date</h3>
                    <p>Choose your preferred day</p>
                  </div>
                </div>

                <div className="md-date-list">
                  {dates.map((date, index) => (
                    <button
                      key={date.value}
                      className={`md-date-card ${
                        selectedDate === date.value ? "active" : ""
                      }`}
                      onClick={() => handleDateChange(date.value)}
                    >
                      <span className="md-date-day">
                        {index === 0 ? "TODAY" : date.day}
                      </span>
                      <strong>{date.number}</strong>
                      <span className="md-date-month">{date.month}</span>
                      {selectedDate === date.value && (
                        <span className="md-date-check">
                          <Icon name="check" size={12} />
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="md-booking-divider" />

              <div className="md-booking-block">
                <div className="md-block-heading">
                  <div className="md-block-icon">
                    <Icon name="map" size={19} />
                  </div>
                  <div>
                    <h3>Choose your cinema</h3>
                    <p>Select a theatre near you</p>
                  </div>
                </div>

                <div className="md-theatre-list">
                  {theatres.map((theatre, index) => (
                    <article
                      key={theatre.id}
                      className={`md-theatre-card ${
                        selectedTheatre === theatre.id ? "active" : ""
                      }`}
                    >
                      <button
                        className="md-theatre-select"
                        onClick={() => handleTheatreChange(theatre.id)}
                      >
                        <span className="md-theatre-radio">
                          {selectedTheatre === theatre.id && <span />}
                        </span>

                        <span className="md-theatre-details">
                          <strong>{theatre.name}</strong>
                          <small>
                            <Icon name="pin" size={13} />
                            {theatre.location}
                          </small>
                          <span className="md-theatre-format">
                            {theatre.format}
                          </span>
                        </span>

                        <span className="md-theatre-price">
                          <small>FROM</small>
                          <strong>₹{theatre.price}</strong>
                        </span>
                      </button>

                      {selectedTheatre === theatre.id && (
                        <div className="md-showtime-area">
                          <div className="md-showtime-label">
                            <span>AVAILABLE SHOWTIMES</span>
                            <span>{theatre.showtimes.length} SHOWS</span>
                          </div>

                          <div className="md-showtime-list">
                            {theatre.showtimes.map((show) => (
                              <button
                                key={show}
                                className={`md-showtime ${
                                  selectedShow === show ? "active" : ""
                                }`}
                                onClick={() => setSelectedShow(show)}
                              >
                                {show}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            </div>

            <aside className="md-summary-card">
              <div className="md-summary-top">
                <span className="md-summary-kicker">YOUR SELECTION</span>
                <span className="md-summary-ticket">
                  <Icon name="ticket" size={19} />
                </span>
              </div>

              <h3>{movieTitle}</h3>
              <span className="md-summary-genre">
                {movie.genre || defaultMovie.genre}
              </span>

              <div className="md-summary-divider" />

              <div className="md-summary-row">
                <span><Icon name="calendar" size={15} /> Date</span>
                <strong>
                  {selectedDateInfo?.full || "Select a date"}
                </strong>
              </div>

              <div className="md-summary-row">
                <span><Icon name="map" size={15} /> Cinema</span>
                <strong>{activeTheatre?.name || "Select a cinema"}</strong>
              </div>

              <div className="md-summary-row">
                <span><Icon name="clock" size={15} /> Showtime</span>
                <strong>{selectedShow || "Not selected"}</strong>
              </div>

              <div className="md-summary-divider" />

              <div className="md-summary-price">
                <span>Ticket price from</span>
                <strong>₹{activeTheatre?.price || 0}</strong>
              </div>

              <button
                className="md-continue-button"
                onClick={handleContinue}
                disabled={!selectedShow}
              >
                Select Seats
                <Icon name="arrow" size={18} />
              </button>

              <p className="md-summary-note">
                <Icon name="check" size={14} />
                Your show selection will be carried forward.
              </p>

              <div className="md-summary-bottom">
                <span>IMOVIES</span>
                <span>ENJOY THE SHOW.</span>
              </div>
            </aside>
          </div>

          <p className="md-demo-note">
            <span /> Theatre and showtime details are currently demo listings.
          </p>
        </div>
      </section>

      <footer className="md-footer">
        <button className="md-footer-brand" onClick={() => navigate("/")}>
          I<span>MOVIES</span><i>.</i>
        </button>
        <span>YOUR MOVIE. YOUR MOMENT.</span>
        <button className="md-back-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          BACK TO TOP ↑
        </button>
      </footer>
    </main>
  );
}