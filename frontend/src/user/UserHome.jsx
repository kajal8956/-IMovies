
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AOS from "aos";
import "aos/dist/aos.css";
import "../styles/userHome.css";

const API_URL = "http://localhost:5000/api";

const movies = [
  { id: "zSWdZVtXT7E", title: "Interstellar", language: "English", genre: "Sci-Fi / Adventure", year: "2014", category: "CLASSIC" },
  { id: "k10ETZ41q5o", title: "The Conjuring", language: "English", genre: "Horror / Mystery", year: "2013", category: "HORROR" },
  { id: "fxNh27fRdYA", title: "Avengers: Doomsday", language: "English", genre: "Action / Sci-Fi", year: "2026", category: "FEATURED" },
  { id: "1zip1rNaNYs", title: "Ramayana", language: "Hindi", genre: "Epic / Drama", year: "2026", category: "UPCOMING" },
  { id: "COZFEaU1pwE", title: "Dhurandhar: The Revenge", language: "Hindi", genre: "Action / Thriller", year: "2026", category: "FEATURED" },
  { id: "nCa4BGy3MJ8", title: "Eetha", language: "Hindi", genre: "Drama", year: "2026", category: "POPULAR" },
  { id: "vdhNar4uxm4", title: "Yeh Prem Mol Liya", language: "Hindi", genre: "Romance / Drama", year: "2026", category: "POPULAR" },
  { id: "FW_PPcr1sPE", title: "Jailer 2", language: "Tamil", genre: "Action / Thriller", year: "2026", category: "FEATURED" },
  { id: "R3AzRsIqxb0", title: "Vrushakarma", language: "Telugu", genre: "Fantasy / Thriller", year: "2026", category: "UPCOMING" },
];

const languages = ["All", "English", "Hindi", "Tamil", "Telugu"];
const genres = ["All", "Action", "Adventure", "Drama", "Horror", "Mystery", "Romance", "Sci-Fi", "Thriller", "Fantasy", "Epic"];
const categories = ["All", "FEATURED", "POPULAR", "CLASSIC", "HORROR", "UPCOMING"];

function getToken() {
  return localStorage.getItem("imoviesToken") || sessionStorage.getItem("imoviesToken");
}

function BrandIcon() {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect width="48" height="48" rx="14" fill="#E50914" />
      <path d="M13 14V34M13 14L24 29L35 14V34" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.7" />
      <path d="m16 16 4.2 4.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function MoviePoster({ movie }) {
  const [quality, setQuality] = useState("maxresdefault");

  return (
    <img
      src={`https://img.youtube.com/vi/${movie.id}/${quality}.jpg`}
      alt={`${movie.title} poster`}
      loading="lazy"
      onError={() => {
        if (quality !== "hqdefault") setQuality("hqdefault");
      }}
    />
  );
}

function getInitials(name = "User") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function UserHome() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [profileMenu, setProfileMenu] = useState(false);

  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("All");
  const [genre, setGenre] = useState("All");
  const [category, setCategory] = useState("All");
  const [activeMovie, setActiveMovie] = useState(2);

  const [bookings, setBookings] = useState([]);
  const [bookingLoading, setBookingLoading] = useState(false);

  const token = getToken();
  const featuredMovie = movies[activeMovie];

  useEffect(() => {
    AOS.init({
      duration: 850,
      once: true,
      offset: 70,
      easing: "ease-out-cubic",
      mirror: false,
    });

    return () => AOS.refreshHard();
  }, []);

  useEffect(() => {
    let active = true;

    const verifyUser = async () => {
      const savedToken = getToken();

      if (!savedToken) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${savedToken}` },
        });

        const data = await response.json();

        if (!response.ok || !data.success || !data.user) {
          throw new Error(data.message || "Your session has expired.");
        }

        if (!active) return;

        if (data.user.role !== "user") {
          navigate("/admin-dashboard", { replace: true });
          return;
        }

        setUser(data.user);

        const storage = localStorage.getItem("imoviesToken")
          ? localStorage
          : sessionStorage;

        storage.setItem("imoviesUser", JSON.stringify(data.user));
      } catch (error) {
        if (!active) return;

        localStorage.removeItem("imoviesToken");
        localStorage.removeItem("imoviesUser");
        sessionStorage.removeItem("imoviesToken");
        sessionStorage.removeItem("imoviesUser");

        navigate("/login", {
          replace: true,
          state: { message: error.message || "Please sign in to continue." },
        });
      } finally {
        if (active) setAuthLoading(false);
      }
    };

    verifyUser();

    return () => {
      active = false;
    };
  }, [navigate]);

  useEffect(() => {
    if (!user || !token) return;

    let active = true;

    const loadBookings = async () => {
      setBookingLoading(true);

      try {
        const response = await fetch(`${API_URL}/bookings/my-bookings`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.status === 404) return;

        const data = await response.json();

        if (response.ok && data.success && active) {
          setBookings(Array.isArray(data.bookings) ? data.bookings : []);
        }
      } catch (error) {
        console.error("Booking history could not be loaded:", error);
      } finally {
        if (active) setBookingLoading(false);
      }
    };

    loadBookings();

    return () => {
      active = false;
    };
  }, [user, token]);

  const filteredMovies = useMemo(() => {
    const query = search.trim().toLowerCase();

    return movies.filter((movie) => {
      const matchesSearch =
        !query ||
        movie.title.toLowerCase().includes(query) ||
        movie.genre.toLowerCase().includes(query) ||
        movie.language.toLowerCase().includes(query) ||
        movie.year.includes(query);

      const matchesLanguage = language === "All" || movie.language === language;
      const matchesGenre = genre === "All" || movie.genre.toLowerCase().includes(genre.toLowerCase());
      const matchesCategory = category === "All" || movie.category === category;

      return matchesSearch && matchesLanguage && matchesGenre && matchesCategory;
    });
  }, [search, language, genre, category]);

  const openMovie = (movie) => {
    const poster = `https://img.youtube.com/vi/${movie.id}/maxresdefault.jpg`;

    navigate("/movie-details", {
      state: { movie: { ...movie, poster, backdrop: poster } },
    });
  };

  const logout = () => {
    localStorage.removeItem("imoviesToken");
    localStorage.removeItem("imoviesUser");
    sessionStorage.removeItem("imoviesToken");
    sessionStorage.removeItem("imoviesUser");
    navigate("/login", { replace: true });
  };

  const resetFilters = () => {
    setSearch("");
    setLanguage("All");
    setGenre("All");
    setCategory("All");
  };

  const scrollTo = (id) => {
    setMobileMenu(false);
    setProfileMenu(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const changeSlide = (direction) => {
    setActiveMovie((current) => (current + direction + movies.length) % movies.length);
  };

  if (authLoading) {
    return (
      <div className="uh-loading">
        <div className="uh-loading-brand"><BrandIcon /></div>
        <div className="uh-loading-track"><span /></div>
        <p>PREPARING YOUR CINEMA EXPERIENCE</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="uh-page">
      <header className="uh-header">
        <div className="uh-nav-wrap">
          <Link to="/user-home" className="uh-brand" onClick={() => setMobileMenu(false)}>
            <BrandIcon />
            <span>IMOVIES<span className="uh-brand-dot">.</span></span>
          </Link>

        <nav className={`uh-nav ${mobileMenu ? "uh-nav-open" : ""}`}>
  <a className="uh-nav-active" href="/userhome" onClick={() => setMobileMenu(false)}>
    Home
  </a>

  <a href="#uh-movies" onClick={() => setMobileMenu(false)}>
    Movies
  </a>

  <a href="/booking-details" onClick={() => setMobileMenu(false)}>
    My Bookings
  </a>

  <a href="#uh-experience" onClick={() => setMobileMenu(false)}>
    Experience
  </a>
</nav>

          <div className="uh-nav-actions">
            <button className="uh-nav-search" type="button" aria-label="Search movies" onClick={() => scrollTo("uh-discover")}>
              <SearchIcon />
            </button>

            <div className="uh-profile-wrap">
              <button
                className="uh-profile-button"
                type="button"
                onClick={() => setProfileMenu((value) => !value)}
                aria-expanded={profileMenu}
              >
                <span className="uh-avatar">{getInitials(user.fullName)}</span>
                <span className="uh-profile-text">
                  <strong>{user.fullName?.split(" ")[0]}</strong>
                  <small>IMOVIES MEMBER</small>
                </span>
                <span className="uh-chevron">⌄</span>
              </button>

              {profileMenu && (
                <div className="uh-profile-dropdown">
                  <div className="uh-dropdown-user">
                    <strong>{user.fullName}</strong>
                    <span>{user.email}</span>
                  </div>
                  <button type="button" onClick={() => scrollTo("uh-account")}>My account</button>
                  <button type="button" className="uh-dropdown-logout" onClick={logout}>Logout <span>↗</span></button>
                </div>
              )}
            </div>

            <button
              type="button"
              className={`uh-menu-toggle ${mobileMenu ? "uh-menu-open" : ""}`}
              onClick={() => setMobileMenu((value) => !value)}
              aria-label="Toggle navigation"
              aria-expanded={mobileMenu}
            >
              <span /><span />
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="uh-hero" id="uh-home">
          <div className="uh-hero-backdrop" key={featuredMovie.id}>
            <img src={`https://img.youtube.com/vi/${featuredMovie.id}/maxresdefault.jpg`} alt={featuredMovie.title} />
          </div>
          <div className="uh-hero-overlay" />
          <div className="uh-hero-grain" />

          <div className="uh-hero-inner">
            <div className="uh-hero-copy" data-aos="fade-up">
              <div className="uh-eyebrow"><span /> YOUR CINEMA, YOUR STORIES</div>
              <p className="uh-hero-welcome">WELCOME BACK, {user.fullName?.split(" ")[0]?.toUpperCase()}</p>
              <h1>Make room for<br /><em>great stories.</em></h1>
              <p className="uh-hero-description">
                Your next unforgettable movie night starts here. Explore
                stories, discover favourites and get ready for the big screen.
              </p>

              <div className="uh-hero-buttons">
                <button className="uh-btn-primary" type="button" onClick={() => scrollTo("uh-movies")}>
                  Explore movies <span>↗</span>
                </button>
                <button className="uh-btn-glass" type="button" onClick={() => openMovie(featuredMovie)}>
                  <span className="uh-play-icon">▶</span> View featured
                </button>
              </div>

              <div className="uh-hero-feature">
                <span className="uh-feature-line" />
                <div>
                  <small>NOW IN THE SPOTLIGHT</small>
                  <strong>{featuredMovie.title}</strong>
                </div>
              </div>
            </div>

            <div className="uh-hero-side" data-aos="fade-left" data-aos-delay="200">
              <span className="uh-side-index">{String(activeMovie + 1).padStart(2, "0")}</span>
              <span className="uh-side-rule" />
              <span className="uh-side-total">{String(movies.length).padStart(2, "0")}</span>
              <span className="uh-side-label">FEATURED COLLECTION</span>
            </div>
          </div>

          <div className="uh-hero-bottom">
            <div className="uh-slider-controls">
              <button type="button" onClick={() => changeSlide(-1)} aria-label="Previous movie">←</button>
              <div className="uh-slider-progress">
                {movies.slice(0, 5).map((movie, index) => (
                  <button
                    key={movie.id}
                    type="button"
                    aria-label={`Show ${movie.title}`}
                    className={activeMovie === index ? "active" : ""}
                    onClick={() => setActiveMovie(index)}
                  />
                ))}
              </div>
              <button type="button" onClick={() => changeSlide(1)} aria-label="Next movie">→</button>
            </div>
          </div>
        </section>

        <section className="uh-account-strip" id="uh-account">
          <div className="uh-account-inner">
            <div className="uh-account-intro">
              <span className="uh-section-label">YOUR IMOVIES MEMBERSHIP</span>
              <h2>Good to see you, <em>{user.fullName?.split(" ")[0]}.</em></h2>
              <p>Your personal space for everything cinema.</p>
            </div>
            <div className="uh-account-details">
              <div className="uh-account-avatar">{getInitials(user.fullName)}</div>
              <div className="uh-account-identity">
                <strong>{user.fullName}</strong>
                <span>{user.email}</span>
              </div>
              <span className="uh-member-status"><i /> ACTIVE MEMBER</span>
            </div>
          </div>
        </section>

        <section className="uh-discover-section" id="uh-movies">
          <div className="uh-section-top" data-aos="fade-up">
            <div>
              <span className="uh-section-label">HANDPICKED FOR YOUR NEXT MOVIE NIGHT</span>
              <h2>Explore the <em>collection.</em></h2>
            </div>
            <p>From timeless classics to stories making their way to the big screen.</p>
          </div>

          <div className="uh-discover-layout">
            <aside className="uh-filter-card" id="uh-discover" data-aos="fade-up">
              <div className="uh-filter-head">
                <div>
                  <span className="uh-section-label">FIND YOUR FILM</span>
                  <h3>Discover</h3>
                </div>
                <span className="uh-filter-symbol">⌕</span>
              </div>

              <label className="uh-search-field">
                <SearchIcon />
                <input type="search" placeholder="Search movies..." value={search} onChange={(event) => setSearch(event.target.value)} />
                {search && <button type="button" onClick={() => setSearch("")}>×</button>}
              </label>

              <div className="uh-filter-block">
                <span className="uh-filter-title">LANGUAGE</span>
                <div className="uh-language-list">
                  {languages.map((item) => (
                    <button type="button" key={item} className={language === item ? "selected" : ""} onClick={() => setLanguage(item)}>
                      {item === "All" ? "All languages" : item}
                      {language === item && <span>✓</span>}
                    </button>
                  ))}
                </div>
              </div>

              <div className="uh-filter-block">
                <label className="uh-filter-title" htmlFor="uh-genre">GENRE</label>
                <select id="uh-genre" value={genre} onChange={(event) => setGenre(event.target.value)}>
                  {genres.map((item) => <option key={item} value={item}>{item === "All" ? "All genres" : item}</option>)}
                </select>
              </div>

              <div className="uh-filter-block">
                <label className="uh-filter-title" htmlFor="uh-category">COLLECTION</label>
                <select id="uh-category" value={category} onChange={(event) => setCategory(event.target.value)}>
                  {categories.map((item) => <option key={item} value={item}>{item === "All" ? "All collections" : item}</option>)}
                </select>
              </div>

              <button className="uh-reset-filters" type="button" onClick={resetFilters}>Reset all filters <span>↻</span></button>
            </aside>

            <div className="uh-results-area">
              <div className="uh-results-toolbar">
                <div>
                  <span className="uh-section-label">THE MOVIE LIBRARY</span>
                  <p><strong>{filteredMovies.length}</strong> titles to explore</p>
                </div>
                <span className="uh-results-note">CURATED FOR YOU</span>
              </div>

              {filteredMovies.length > 0 ? (
                <div className="uh-movie-grid">
                  {filteredMovies.map((movie, index) => (
                    <article className="uh-movie-card" key={movie.id} data-aos="fade-up" data-aos-delay={(index % 3) * 80}>
                      <button className="uh-poster" type="button" onClick={() => openMovie(movie)} aria-label={`View ${movie.title}`}>
                        <MoviePoster movie={movie} />
                        <span className="uh-poster-shade" />
                        <span className="uh-poster-category">{movie.category}</span>
                        <span className="uh-poster-action">▶</span>
                      </button>

                      <div className="uh-movie-meta">
                        <div className="uh-movie-title-row">
                          <h3>{movie.title}</h3>
                          <span>{movie.year}</span>
                        </div>
                        <p>{movie.genre}</p>
                        <div className="uh-movie-bottom">
                          <span className="uh-movie-language">{movie.language}</span>
                          <button type="button" onClick={() => openMovie(movie)}>Book now <span>↗</span></button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="uh-no-results">
                  <span>⌕</span>
                  <h3>No movies found</h3>
                  <p>Try a different search or adjust your filters.</p>
                  <button type="button" className="uh-btn-primary" onClick={resetFilters}>Clear filters ↻</button>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="uh-cinema-banner" id="uh-experience">
          <div className="uh-banner-image" />
          <div className="uh-banner-overlay" />
          <div className="uh-banner-content" data-aos="fade-right">
            <span className="uh-section-label">THE MAGIC OF THE BIG SCREEN</span>
            <h2>Some stories are<br />better <em>experienced.</em></h2>
            <p>Take your seat, settle in and let the story take over.</p>
            <button type="button" className="uh-btn-primary" onClick={() => scrollTo("uh-movies")}>Find your movie <span>↗</span></button>
          </div>
          <div className="uh-banner-stamp">YOUR<br />MOVIE<br />MOMENT<span>✦</span></div>
        </section>

        <section className="uh-bookings-section" id="uh-bookings">
          <div className="uh-section-top" data-aos="fade-up">
            <div>
              <span className="uh-section-label">YOUR CINEMA ACTIVITY</span>
              <h2>Every ticket tells <em>a story.</em></h2>
            </div>
            <p>Keep track of your upcoming shows and past movie experiences.</p>
          </div>

          {bookingLoading ? (
            <div className="uh-booking-state">
              <div className="uh-small-loader" />
              <p>Loading your booking history...</p>
            </div>
          ) : bookings.length > 0 ? (
            <div className="uh-booking-grid">
              {bookings.map((booking) => (
                <article className="uh-booking-card" key={booking.id || booking.booking_id}>
                  <div className="uh-booking-icon">▣</div>
                  <div className="uh-booking-info">
                    <span className="uh-section-label">BOOKING DETAILS</span>
                    <h3>{booking.movieTitle || booking.movie_title || "Movie booking"}</h3>
                    <p>{booking.showDate || booking.show_date || "Show date unavailable"}</p>
                  </div>
                  <span className="uh-booking-status">{booking.status || "Booked"}</span>
                </article>
              ))}
            </div>
          ) : (
            <div className="uh-booking-empty" data-aos="fade-up">
              <div className="uh-empty-ticket">▤</div>
              <div>
                <span className="uh-section-label">YOUR NEXT CHAPTER STARTS HERE</span>
                <h3>No bookings just yet.</h3>
                <p>Once you book a movie, your ticket details will appear right here.</p>
                <button type="button" className="uh-btn-primary" onClick={() => scrollTo("uh-movies")}>Discover movies <span>↗</span></button>
              </div>
            </div>
          )}
        </section>

        <section className="uh-final-cta">
          <div className="uh-cta-orbit uh-cta-orbit-one" />
          <div className="uh-cta-orbit uh-cta-orbit-two" />
          <div className="uh-cta-content" data-aos="zoom-in">
            <span className="uh-section-label">YOUR NEXT MOVIE NIGHT AWAITS</span>
            <h2>Your seat is<br /><em>waiting.</em></h2>
            <p>Pick a story. Make a plan. We'll see you at the cinema.</p>
            <button type="button" className="uh-btn-primary" onClick={() => scrollTo("uh-movies")}>Explore movies <span>↗</span></button>
          </div>
        </section>
      </main>

      <footer className="uh-footer">
        <div className="uh-footer-bottom">
          <span>© 2026 IMovies. All rights reserved.</span>
          <a href="#uh-home">Back to top ↑</a>
        </div>
      </footer>
    </div>
  );
}