
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AOS from "aos";
import "aos/dist/aos.css";

import Login from "./pages/login";
import Register from "./pages/Register";
import MovieDetails from "./user/MovieDetails";
import SeatSelection from "./user/SeatSelection";
import Payment from "./user/Payment";
import UserHome from "./user/UserHome";
import ETicket from "./user/ETicket";
import BookingDetails from "./user/BookingDetails";
import AdminDashboard from "./admin/AdminDashboard";

const movies = [
  {
    id: "zSWdZVtXT7E",
    title: "Interstellar",
    language: "English",
    genre: "Sci-Fi / Adventure",
    year: "2014",
    rating: "CLASSIC",
    description: "A journey beyond the stars, across time and space.",
  },
  {
    id: "k10ETZ41q5o",
    title: "The Conjuring",
    language: "English",
    genre: "Horror / Mystery",
    year: "2013",
    rating: "HORROR",
    description: "Some stories are better left untold.",
  },
  {
    id: "fxNh27fRdYA",
    title: "Avengers: Doomsday",
    language: "English",
    genre: "Action / Sci-Fi",
    year: "2026",
    rating: "FEATURED",
    description: "The next chapter of an extraordinary universe.",
  },
  {
    id: "1zip1rNaNYs",
    title: "Ramayana",
    language: "Hindi",
    genre: "Epic / Drama",
    year: "2026",
    rating: "UPCOMING",
    description: "An epic story brought to the big screen.",
  },
  {
    id: "COZFEaU1pwE",
    title: "Dhurandhar: The Revenge",
    language: "Hindi",
    genre: "Action / Thriller",
    year: "2026",
    rating: "FEATURED",
    description: "A high-stakes story of action and courage.",
  },
  {
    id: "nCa4BGy3MJ8",
    title: "Eetha",
    language: "Hindi",
    genre: "Drama",
    year: "2026",
    rating: "POPULAR",
    description: "A story of passion, ambition and determination.",
  },
  {
    id: "vdhNar4uxm4",
    title: "Yeh Prem Mol Liya",
    language: "Hindi",
    genre: "Romance / Drama",
    year: "2026",
    rating: "POPULAR",
    description: "A heartfelt story of love and relationships.",
  },
  {
    id: "FW_PPcr1sPE",
    title: "Jailer 2",
    language: "Tamil",
    genre: "Action / Thriller",
    year: "2026",
    rating: "FEATURED",
    description: "A powerful return to the world of action.",
  },
  {
    id: "R3AzRsIqxb0",
    title: "Vrushakarma",
    language: "Telugu",
    genre: "Fantasy / Thriller",
    year: "2026",
    rating: "UPCOMING",
    description: "A mysterious world of fantasy and adventure.",
  },
];

const languages = ["All", "English", "Hindi", "Tamil", "Telugu"];

const genres = [
  "All",
  "Action",
  "Adventure",
  "Drama",
  "Horror",
  "Mystery",
  "Romance",
  "Sci-Fi",
  "Thriller",
  "Fantasy",
  "Epic",
];

const categories = [
  "All",
  "CLASSIC",
  "HORROR",
  "FEATURED",
  "UPCOMING",
  "POPULAR",
];

const years = ["All", ...new Set(movies.map((movie) => movie.year))];

const experienceImage =
  "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1800&q=90";

const cinemaImage =
  "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1800&q=90";

const ctaImage =
  "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=1800&q=90";

function BrandIcon({ size = 39 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="1" y="1" width="46" height="46" rx="14" fill="#E50914" />
      <path
        d="M13 14V34M13 14L24 29L35 14V34"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="13" cy="9" r="2" fill="white" />
      <circle cx="35" cy="39" r="2" fill="white" />
    </svg>
  );
}

function ArrowIcon() {
  return <span aria-hidden="true">↗</span>;
}

function loadYouTubeAPI() {
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }

  if (window.__imoviesYouTubePromise) {
    return window.__imoviesYouTubePromise;
  }

  window.__imoviesYouTubePromise = new Promise((resolve) => {
    const previousCallback = window.onYouTubeIframeAPIReady;

    window.onYouTubeIframeAPIReady = () => {
      if (typeof previousCallback === "function") {
        previousCallback();
      }

      resolve(window.YT);
    };

    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );

    if (!existingScript) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.body.appendChild(script);
    }
  });

  return window.__imoviesYouTubePromise;
}

function MovieImage({ videoId, title }) {
  const [imageSrc, setImageSrc] = useState(
    `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
  );

  const handleImageError = () => {
    const fallback = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

    if (imageSrc !== fallback) {
      setImageSrc(fallback);
    }
  };

  return (
    <img
      src={imageSrc}
      alt={`${title} movie poster`}
      loading="lazy"
      onError={handleImageError}
    />
  );
}

function HomePage() {
  const navigate = useNavigate();

  const [activeIndex, setActiveIndex] = useState(0);
  const [playerReady, setPlayerReady] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [activeLanguage, setActiveLanguage] = useState("All");
  const [activeGenre, setActiveGenre] = useState("All");
  const [activeYear, setActiveYear] = useState("All");
  const [activeCategory, setActiveCategory] = useState("All");

  const playerHostRef = useRef(null);
  const playerRef = useRef(null);

  const activeMovie = movies[activeIndex];

  useEffect(() => {
    AOS.init({
      duration: 850,
      once: true,
      offset: 65,
      easing: "ease-out-cubic",
    });

    AOS.refresh();
  }, []);

  useEffect(() => {
    let mounted = true;

    loadYouTubeAPI().then((YT) => {
      if (!mounted || !playerHostRef.current || playerRef.current) {
        return;
      }

      playerRef.current = new YT.Player(playerHostRef.current, {
        width: "100%",
        height: "100%",
        videoId: movies[0].id,
        playerVars: {
          autoplay: 1,
          mute: 1,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          iv_load_policy: 3,
          disablekb: 1,
          fs: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            event.target.mute();
            event.target.setPlaybackQuality("hd1080");
            event.target.playVideo();

            if (mounted) {
              setPlayerReady(true);
            }
          },
          onStateChange: (event) => {
            if (event.data === YT.PlayerState.ENDED) {
              setActiveIndex((current) => (current + 1) % movies.length);
            }
          },
        },
      });
    });

    return () => {
      mounted = false;

      if (playerRef.current) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!playerReady || !playerRef.current) return;

    playerRef.current.loadVideoById({
      videoId: activeMovie.id,
      suggestedQuality: "hd1080",
    });

    if (soundEnabled) {
      playerRef.current.unMute();
      playerRef.current.setVolume(75);
    } else {
      playerRef.current.mute();
    }
  }, [activeIndex, playerReady, activeMovie.id, soundEnabled]);

  const filteredMovies = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return movies.filter((movie) => {
      const matchesSearch =
        !search ||
        movie.title.toLowerCase().includes(search) ||
        movie.genre.toLowerCase().includes(search) ||
        movie.language.toLowerCase().includes(search) ||
        movie.year.includes(search) ||
        movie.rating.toLowerCase().includes(search);

      const matchesLanguage =
        activeLanguage === "All" || movie.language === activeLanguage;

      const matchesGenre =
        activeGenre === "All" ||
        movie.genre.toLowerCase().includes(activeGenre.toLowerCase());

      const matchesYear = activeYear === "All" || movie.year === activeYear;

      const matchesCategory =
        activeCategory === "All" || movie.rating === activeCategory;

      return (
        matchesSearch &&
        matchesLanguage &&
        matchesGenre &&
        matchesYear &&
        matchesCategory
      );
    });
  }, [
    searchTerm,
    activeLanguage,
    activeGenre,
    activeYear,
    activeCategory,
  ]);

  const goToTrailer = (index) => {
    setActiveIndex((index + movies.length) % movies.length);
  };

  const enableSound = () => {
    const nextSoundState = !soundEnabled;
    setSoundEnabled(nextSoundState);

    if (playerRef.current) {
      if (nextSoundState) {
        playerRef.current.unMute();
        playerRef.current.setVolume(75);
        playerRef.current.playVideo();
      } else {
        playerRef.current.mute();
      }
    }
  };

  const scrollToMovies = () => {
    document.getElementById("explore")?.scrollIntoView({
      behavior: "smooth",
    });
    setMobileMenuOpen(false);
  };

  const handleMovieClick = (movieId) => {
    const index = movies.findIndex((movie) => movie.id === movieId);

    if (index !== -1) {
      goToTrailer(index);
      document.getElementById("home")?.scrollIntoView({
        behavior: "smooth",
      });
    }
  };

  // Book Now always opens the existing Login page.
  const openMovieDetails = (movie) => {
    const poster = `https://img.youtube.com/vi/${movie.id}/maxresdefault.jpg`;

    navigate("/login", {
      state: {
        redirectTo: "/movie-details",
        movie: {
          ...movie,
          poster,
          backdrop: poster,
        },
      },
    });
  };

  const resetFilters = () => {
    setSearchTerm("");
    setActiveLanguage("All");
    setActiveGenre("All");
    setActiveYear("All");
    setActiveCategory("All");
  };

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    activeLanguage !== "All" ||
    activeGenre !== "All" ||
    activeYear !== "All" ||
    activeCategory !== "All";

  return (
    <div className="imovies-app">
      {/* NAVBAR */}
      <header className="site-header">
        <div className="navbar-inner">
          <a className="brand-logo" href="#home" aria-label="IMovies home">
            <BrandIcon />
            <span>
              movies<span className="brand-dot">.</span>
            </span>
          </a>

          <button
            className={`mobile-menu-toggle ${mobileMenuOpen ? "active" : ""}`}
            type="button"
            aria-label="Toggle navigation"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((value) => !value)}
          >
            <span />
            <span />
            <span />
          </button>

          <nav className={`main-nav ${mobileMenuOpen ? "nav-open" : ""}`}>
            <a href="#home" onClick={() => setMobileMenuOpen(false)}>
              Home
            </a>
            <a href="#explore" onClick={() => setMobileMenuOpen(false)}>
              Movies
            </a>
            <a href="#experience" onClick={() => setMobileMenuOpen(false)}>
              Experience
            </a>
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>
              How it works
            </a>
            <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
              Login
            </Link>
          </nav>

          <button className="nav-ticket-btn" onClick={scrollToMovies}>
            Book tickets <ArrowIcon />
          </button>
        </div>
      </header>

      <main>
        {/* CINEMATIC HERO */}
        <section className="hero-section" id="home">
          <div className="hero-video-wrap">
            <div
              className="hero-video"
              id="imovies-hero-player"
              ref={playerHostRef}
            />
          </div>

          <div className="hero-video-shade" />

          <div className="hero-grain" />

          <div className="hero-content">
            <div className="hero-topline" data-aos="fade-down">
              <span className="live-dot" />
              THE CINEMA EXPERIENCE STARTS HERE
            </div>

            <div className="hero-movie-info" key={activeMovie.id}>
              <div className="hero-meta">
                <span>{activeMovie.year}</span>
                <i />
                <span>{activeMovie.language}</span>
                <i />
                <span>{activeMovie.genre}</span>
              </div>

              <p className="hero-overline">NOW PLAYING IN THE SPOTLIGHT</p>

              <h1>{activeMovie.title}</h1>

              <p className="hero-description">
                {activeMovie.description}
              </p>

              <div className="hero-actions">
                <button className="primary-btn" onClick={scrollToMovies}>
                  Explore movies <ArrowIcon />
                </button>

                <button className="sound-btn" onClick={enableSound}>
                  <span>{soundEnabled ? "♫" : "♪"}</span>
                  {soundEnabled ? "Mute trailer" : "Enable sound"}
                </button>
              </div>
            </div>
          </div>

          <div className="hero-bottom">
            <div className="hero-slider-status">
              <span className="hero-current-number">
                {String(activeIndex + 1).padStart(2, "0")}
              </span>
              <span className="hero-status-line" />
              <span className="hero-total-number">
                {String(movies.length).padStart(2, "0")}
              </span>
              <span className="hero-status-label">FEATURED TRAILERS</span>
            </div>

            <div className="hero-slider-controls">
              <button
                type="button"
                aria-label="Previous trailer"
                onClick={() => goToTrailer(activeIndex - 1)}
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Next trailer"
                onClick={() => goToTrailer(activeIndex + 1)}
              >
                →
              </button>
            </div>
          </div>

          <a className="hero-scroll" href="#explore">
            <span />
            SCROLL TO DISCOVER
          </a>

          <div className="hero-side-label">IMOVIES / 2026</div>
        </section>

        {/* CINEMA PROMISE STRIP */}
        <section className="promise-strip">
          <div className="promise-item">
            <span className="promise-icon">✦</span>
            <div>
              <strong>Stories worth watching</strong>
              <small>Curated movie collection</small>
            </div>
          </div>

          <div className="promise-divider" />

          <div className="promise-item">
            <span className="promise-icon">▣</span>
            <div>
              <strong>Your seat, your choice</strong>
              <small>Simple seat selection</small>
            </div>
          </div>

          <div className="promise-divider" />

          <div className="promise-item">
            <span className="promise-icon">↗</span>
            <div>
              <strong>Booking made simple</strong>
              <small>A smoother movie plan</small>
            </div>
          </div>
        </section>

        {/* FEATURED MOVIE COLLECTION */}
        <section className="featured-section section-pad">
          <div className="section-heading" data-aos="fade-up">
            <div>
              <p className="section-kicker">HANDPICKED FOR YOUR SCREEN</p>
              <h2>
                The spotlight <em>is yours.</em>
              </h2>
            </div>

            <button className="text-link" onClick={scrollToMovies}>
              Explore collection <ArrowIcon />
            </button>
          </div>

          <div className="featured-grid">
            <button
              type="button"
              className="featured-card featured-card-large"
              onClick={() => openMovieDetails(movies[2])}
              data-aos="fade-up"
            >
              <MovieImage videoId={movies[2].id} title={movies[2].title} />
              <span className="featured-card-shade" />
              <span className="featured-label">FEATURED RELEASE</span>
              <span className="featured-card-content">
                <small>{movies[2].year} · {movies[2].language}</small>
                <strong>Avengers: Doomsday</strong>
                <span>Discover movie <ArrowIcon /></span>
              </span>
            </button>

            <button
              type="button"
              className="featured-card"
              onClick={() => openMovieDetails(movies[4])}
              data-aos="fade-up"
              data-aos-delay="100"
            >
              <MovieImage videoId={movies[4].id} title={movies[4].title} />
              <span className="featured-card-shade" />
              <span className="featured-label">INDIAN CINEMA</span>
              <span className="featured-card-content">
                <small>{movies[4].year} · {movies[4].language}</small>
                <strong>Dhurandhar: The Revenge</strong>
                <span>Discover movie <ArrowIcon /></span>
              </span>
            </button>

            <button
              type="button"
              className="featured-card"
              onClick={() => openMovieDetails(movies[7])}
              data-aos="fade-up"
              data-aos-delay="200"
            >
              <MovieImage videoId={movies[7].id} title={movies[7].title} />
              <span className="featured-card-shade" />
              <span className="featured-label">SOUTHERN STORIES</span>
              <span className="featured-card-content">
                <small>{movies[7].year} · {movies[7].language}</small>
                <strong>Jailer 2</strong>
                <span>Discover movie <ArrowIcon /></span>
              </span>
            </button>
          </div>
        </section>

        {/* MOVIE EXPLORER */}
        <section className="movies-section section-pad" id="explore">
          <div className="section-heading" data-aos="fade-up">
            <div>
              <p className="section-kicker">THE BIG SCREEN COLLECTION</p>
              <h2>
                Find your next <em>favourite.</em>
              </h2>
            </div>

            <p className="section-description">
              From timeless favourites to the latest blockbusters. Find a
              story that stays with you.
            </p>
          </div>

          <div className="movie-explorer" data-aos="fade-up">
            <div className="explorer-top">
              <div className="explorer-title">
                <span className="explorer-icon">⌕</span>
                <div>
                  <h3>Explore the collection</h3>
                  <p>Find the perfect movie for your next outing.</p>
                </div>
              </div>

              <div className="explorer-results">
                <strong>{filteredMovies.length}</strong>
                <span> MOVIES FOUND</span>
              </div>
            </div>

            <div className="search-field">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search movies, genres, language..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                aria-label="Search movies"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </div>

            <div className="language-filter">
              <span className="filter-caption">LANGUAGE</span>
              <div className="filter-chips">
                {languages.map((language) => (
                  <button
                    type="button"
                    key={language}
                    className={
                      activeLanguage === language ? "active" : ""
                    }
                    onClick={() => setActiveLanguage(language)}
                  >
                    {language === "All" ? "All languages" : language}
                  </button>
                ))}
              </div>
            </div>

            <div className="advanced-filters">
              <label>
                <span className="filter-caption">GENRE</span>
                <select
                  value={activeGenre}
                  onChange={(event) => setActiveGenre(event.target.value)}
                >
                  {genres.map((genre) => (
                    <option key={genre} value={genre}>
                      {genre === "All" ? "All genres" : genre}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="filter-caption">RELEASE YEAR</span>
                <select
                  value={activeYear}
                  onChange={(event) => setActiveYear(event.target.value)}
                >
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year === "All" ? "All years" : year}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="filter-caption">COLLECTION</span>
                <select
                  value={activeCategory}
                  onChange={(event) => setActiveCategory(event.target.value)}
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category === "All"
                        ? "All categories"
                        : category.charAt(0) +
                          category.slice(1).toLowerCase()}
                    </option>
                  ))}
                </select>
              </label>

              {hasActiveFilters && (
                <button
                  type="button"
                  className="reset-filters"
                  onClick={resetFilters}
                >
                  Reset filters ↺
                </button>
              )}
            </div>
          </div>

          <div className="movie-grid">
            {filteredMovies.map((movie, index) => (
              <article
                className="movie-card"
                key={movie.id}
                data-aos="fade-up"
                data-aos-delay={(index % 3) * 70}
              >
                <button
                  type="button"
                  className="movie-poster"
                  onClick={() => handleMovieClick(movie.id)}
                  aria-label={`Play ${movie.title} trailer`}
                >
                  <MovieImage videoId={movie.id} title={movie.title} />
                  <span className="poster-overlay" />
                  <span className="poster-tag">{movie.rating}</span>
                  <span className="poster-play">▶</span>
                  <span className="poster-watch">WATCH TRAILER</span>
                </button>

                <div className="movie-card-body">
                  <div className="movie-card-heading">
                    <div>
                      <h3>{movie.title}</h3>
                      <p>{movie.genre}</p>
                    </div>
                    <span className="movie-language">{movie.language}</span>
                  </div>

                  <div className="movie-card-footer">
                    <span>{movie.year}</span>
                    <button
                      type="button"
                      onClick={() => openMovieDetails(movie)}
                    >
                      Book Now <ArrowIcon />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {filteredMovies.length === 0 && (
            <div className="empty-movies">
              <span>⌕</span>
              <h3>No movies found</h3>
              <p>Try another title or choose a different filter.</p>
              <button type="button" onClick={resetFilters}>
                Clear all filters
              </button>
            </div>
          )}
        </section>

        {/* CINEMA EXPERIENCE SHOWCASE */}
        <section
          className="experience-section"
          id="experience"
          style={{ backgroundImage: `url("${experienceImage}")` }}
        >
          <div className="experience-overlay" />

          <div className="experience-content" data-aos="fade-right">
            <p className="section-kicker">MORE THAN JUST A MOVIE</p>
            <h2>
              Feel every
              <br />
              frame. <em>Live</em>
              <br />
              every story.
            </h2>
            <p>
              Big-screen moments deserve a better beginning. Discover movies,
              choose your seats and make your next cinema plan with IMovies.
            </p>
            <button className="primary-btn" onClick={scrollToMovies}>
              Find your movie <ArrowIcon />
            </button>
          </div>

          <div className="experience-index">
            <span>01</span>
            <i />
            <span>THE IMOVIES EXPERIENCE</span>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="steps-section section-pad" id="how-it-works">
          <div className="section-heading" data-aos="fade-up">
            <div>
              <p className="section-kicker">THREE STEPS. ONE GREAT PLAN.</p>
              <h2>
                Your movie night,
                <br />
                <em>made simple.</em>
              </h2>
            </div>
            <p className="section-description">
              Less planning. More movie magic. Start your next cinema
              experience in a few simple steps.
            </p>
          </div>

          <div className="steps-grid">
            <article className="step-card" data-aos="fade-up">
              <div className="step-top">
                <span>01</span>
                <span className="step-icon">⌕</span>
              </div>
              <h3>Choose your movie</h3>
              <p>
                Explore the collection and discover the story you want to
                experience.
              </p>
              <span className="step-bottom">DISCOVER</span>
            </article>

            <article
              className="step-card step-card-highlight"
              data-aos="fade-up"
              data-aos-delay="100"
            >
              <div className="step-top">
                <span>02</span>
                <span className="step-icon">▦</span>
              </div>
              <h3>Select your seats</h3>
              <p>
                Choose your showtime and pick the seats that make the moment
                yours.
              </p>
              <span className="step-bottom">PERSONALISE</span>
            </article>

            <article
              className="step-card"
              data-aos="fade-up"
              data-aos-delay="200"
            >
              <div className="step-top">
                <span>03</span>
                <span className="step-icon">✦</span>
              </div>
              <h3>Enjoy the show</h3>
              <p>
                Complete your booking, get your ticket and enjoy the big
                screen.
              </p>
              <span className="step-bottom">EXPERIENCE</span>
            </article>
          </div>
        </section>

        {/* CINEMA IMAGE BREAK */}
        <section
          className="cinema-break"
          style={{ backgroundImage: `url("${cinemaImage}")` }}
        >
          <div className="cinema-break-overlay" />
          <div className="cinema-break-content" data-aos="zoom-in">
            <span>THE MAGIC OF THE BIG SCREEN</span>
            <h2>
              Some moments
              <br />
              deserve <em>the cinema.</em>
            </h2>
          </div>
        </section>

        {/* FINAL CTA */}
        <section
          className="final-cta"
          style={{ backgroundImage: `url("${ctaImage}")` }}
        >
          <div className="final-cta-overlay" />

          <div className="final-cta-content" data-aos="fade-up">
            <p className="section-kicker">YOUR NEXT MOVIE NIGHT</p>
            <h2>
              Your seat
              <br />
              is <em>waiting.</em>
            </h2>
            <p>
              Pick a movie. Make a plan. Let the big-screen experience begin.
            </p>
            <button className="primary-btn" onClick={scrollToMovies}>
              Explore movies <ArrowIcon />
            </button>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <a className="brand-logo footer-logo" href="#home">
              <BrandIcon size={36} />
              <span>
                movies<span className="brand-dot">.</span>
              </span>
            </a>
            <p>Stories worth leaving home for.</p>
          </div>

          <div className="footer-links">
            <a href="#home">Home</a>
            <a href="#explore">Movies</a>
            <a href="#experience">Experience</a>
            <a href="#how-it-works">How it works</a>
            <Link to="/login">Login</Link>
          </div>

          <a href="#home" className="back-to-top">
            BACK TO TOP ↑
          </a>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} IMovies. All rights reserved.</span>
          <span>MADE FOR MOVIE LOVERS</span>
        </div>
      </footer>
    </div>
  );
}

function App() {
  const location = useLocation();

  if (location.pathname === "/login") return <Login />;
  if (location.pathname === "/register") return <Register />;
  if (location.pathname === "/movie-details") return <MovieDetails />;
  if (location.pathname === "/seats") return <SeatSelection />;
  if (location.pathname === "/payment") return <Payment />;
  if (location.pathname === "/user-home") return <UserHome />;
  if (location.pathname === "/e-ticket") return <ETicket />;
  if (location.pathname === "/booking-details") return <BookingDetails />;
  if (location.pathname === "/admin-dashboard") return <AdminDashboard />;

  return <HomePage />;
}

export default App;