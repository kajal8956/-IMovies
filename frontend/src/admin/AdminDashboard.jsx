import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/adminDashboard.css";
import API_URL from "../services/api";

const API = `${API_URL}/admin`;

const emptyMovie = {
  title: "",
  description: "",
  poster_url: "",
  trailer_url: "",
  language: "Hindi",
  genre: "",
  release_year: "",
  duration: "",
  certificate: "UA",
  category: "POPULAR",
  ticket_price: "150",
  movie_status: "active",
};

const navItems = [
  { id: "dashboard", icon: "⌂", label: "Overview" },
  { id: "movies", icon: "▣", label: "Movies" },
  { id: "bookings", icon: "▤", label: "Bookings" },
  { id: "users", icon: "♙", label: "Customers" },
];

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalMovies: 0,
    totalBookings: 0,
    pendingBookings: 0,
    totalRevenue: 0,
  });

  const [movies, setMovies] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);

  const [movieForm, setMovieForm] = useState(emptyMovie);
  const [editingId, setEditingId] = useState(null);
  const [showMovieForm, setShowMovieForm] = useState(false);

  const [search, setSearch] = useState("");
  const [bookingFilter, setBookingFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getToken = () =>
    localStorage.getItem("imoviesToken") ||
    sessionStorage.getItem("imoviesToken");

  const request = async (endpoint, options = {}) => {
    const response = await fetch(`${API}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Something went wrong.");
    }

    return data;
  };

  const loadDashboard = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);
    setError("");

    try {
      const [statsData, moviesData, bookingsData, usersData] =
        await Promise.all([
          request("/stats"),
          request("/movies"),
          request("/bookings"),
          request("/users"),
        ]);

      setStats(statsData.stats);
      setMovies(moviesData.movies);
      setBookings(bookingsData.bookings);
      setUsers(usersData.users);
    } catch (err) {
      setError(err.message);

      if (
        err.message.toLowerCase().includes("session") ||
        err.message.toLowerCase().includes("token") ||
        err.message.toLowerCase().includes("admin")
      ) {
        navigate("/login");
      }
    } finally {
      if (showLoader) setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    const userData =
      localStorage.getItem("imoviesUser") ||
      sessionStorage.getItem("imoviesUser");

    const token = getToken();

    if (!token || !userData) {
      navigate("/login");
      return;
    }

    try {
      const user = JSON.parse(userData);

      if (user.role !== "admin" || user.email !== "admin@gmail.com") {
        navigate("/");
        return;
      }
    } catch {
      navigate("/login");
      return;
    }

    loadDashboard();
  }, [loadDashboard, navigate]);

  const notify = (text) => {
    setMessage(text);
    setError("");
    window.setTimeout(() => setMessage(""), 3500);
  };

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "—";

  const openAddMovie = () => {
    setEditingId(null);
    setMovieForm(emptyMovie);
    setShowMovieForm(true);
  };

  const openEditMovie = (movie) => {
    setEditingId(movie.id);
    setMovieForm({
      title: movie.title || "",
      description: movie.description || "",
      poster_url: movie.poster_url || "",
      trailer_url: movie.trailer_url || "",
      language: movie.language || "Hindi",
      genre: movie.genre || "",
      release_year: movie.release_year || "",
      duration: movie.duration || "",
      certificate: movie.certificate || "UA",
      category: movie.category || "POPULAR",
      ticket_price: movie.ticket_price || "150",
      movie_status: movie.movie_status || "active",
    });
    setShowMovieForm(true);
  };

  const handleMovieSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = {
        ...movieForm,
        release_year: movieForm.release_year || null,
        ticket_price: Number(movieForm.ticket_price),
      };

      if (editingId) {
        await request(`/movies/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        notify("Movie details updated successfully.");
      } else {
        await request("/movies", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        notify("New movie added successfully.");
      }

      setShowMovieForm(false);
      setEditingId(null);
      setMovieForm(emptyMovie);
      await loadDashboard(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMovie = async (id) => {
    if (!window.confirm("Permanently delete this movie?")) return;

    try {
      const data = await request(`/movies/${id}`, {
        method: "DELETE",
      });

      notify(data.message);
      await loadDashboard(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleBookingStatus = async (id, status, refund = false) => {
    const booking = bookings.find((item) => item.id === id);

    const confirmation = refund
      ? `Cancel booking ${booking?.booking_reference || `#${id}`} and mark its successful payment as refunded in IMovies? This does not transfer money to the customer.`
      : status === "confirmed"
      ? "Confirm this booking?"
      : "Decline this booking?";

    if (!window.confirm(confirmation)) return;

    setProcessingId(id);
    setError("");

    try {
      const data = await request(`/bookings/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status, refund }),
      });

      notify(data.message);
      await loadDashboard(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("imoviesToken");
    localStorage.removeItem("imoviesUser");
    sessionStorage.removeItem("imoviesToken");
    sessionStorage.removeItem("imoviesUser");
    navigate("/login");
  };

  const filteredMovies = movies.filter((movie) =>
    `${movie.title} ${movie.language} ${movie.genre}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredBookings = bookings.filter((booking) => {
    const text =
      `${booking.booking_reference} ${booking.full_name} ${booking.movie_title}`
        .toLowerCase();

    return (
      text.includes(search.toLowerCase()) &&
      (bookingFilter === "all" ||
        booking.booking_status === bookingFilter)
    );
  });

  const filteredUsers = users.filter((user) =>
    `${user.full_name} ${user.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const changeTab = (tab) => {
    setActiveTab(tab);
    setSearch("");
    setBookingFilter("all");
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-mark">i</div>
          <div>
            <h2>IMOVIES<span>.</span></h2>
            <p>CONTROL CENTER</p>
          </div>
        </div>

        <div className="admin-workspace-label">MAIN MENU</div>

        <nav className="admin-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={activeTab === item.id ? "active" : ""}
              onClick={() => changeTab(item.id)}
            >
              <span className="admin-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {item.id === "bookings" && stats.pendingBookings > 0 && (
                <span className="admin-nav-count">
                  {stats.pendingBookings}
                </span>
              )}
              {activeTab === item.id && <span className="admin-nav-line" />}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-status">
            <span className="admin-live-indicator" />
            All systems operational
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div className="admin-profile-info">
              <strong>Administrator</strong>
              <span>admin@gmail.com</span>
            </div>
            <span className="admin-profile-badge">ADMIN</span>
          </div>

          <button className="admin-logout" onClick={handleLogout}>
            <span>↗</span> Sign out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <div className="admin-breadcrumb">
              IMOVIES <span>/</span> {activeTab.toUpperCase()}
            </div>
            <h1>
              {activeTab === "dashboard"
                ? "Dashboard"
                : activeTab === "movies"
                ? "Movie Management"
                : activeTab === "bookings"
                ? "Booking Management"
                : "Customer Management"}
            </h1>
          </div>

          <div className="admin-top-actions">
            <div className="admin-system-status">
              <span /> LIVE SYSTEM
            </div>
            <button
              className="admin-refresh"
              onClick={() => loadDashboard()}
              title="Refresh dashboard"
            >
              ↻
            </button>
          </div>
        </header>

        {message && (
          <div className="admin-alert success">
            <span>✓</span> {message}
            <button onClick={() => setMessage("")}>×</button>
          </div>
        )}

        {error && (
          <div className="admin-alert error">
            <span>!</span> {error}
            <button onClick={() => setError("")}>×</button>
          </div>
        )}

        {loading ? (
          <div className="admin-loading">
            <div className="admin-loader-ring" />
            <h3>Preparing your workspace</h3>
            <p>Connecting to IMovies services...</p>
          </div>
        ) : (
          <div className="admin-page-content" key={activeTab}>
            {activeTab === "dashboard" && (
              <>
                <section className="admin-hero">
                  <div className="admin-hero-content">
                    <span className="admin-eyebrow">
                      YOUR CINEMA. YOUR CONTROL.
                    </span>
                    <h2>
                      Welcome back,
                      <br />
                      <span>Administrator.</span>
                    </h2>
                    <p>
                      Manage your movies, customers and reservations
                      from one central workspace.
                    </p>
                    <button onClick={() => changeTab("movies")}>
                      Manage Movie Library <span>→</span>
                    </button>
                  </div>
                  <div className="admin-hero-art">
                    <div className="admin-hero-ring ring-one" />
                    <div className="admin-hero-ring ring-two" />
                    <div className="admin-hero-symbol">i</div>
                    <span className="admin-hero-caption">
                      THE BIG SCREEN EXPERIENCE
                    </span>
                  </div>
                  <div className="admin-hero-index">01 / IMOVIES ADMIN</div>
                </section>

                <div className="admin-section-title">
                  <div>
                    <span className="admin-eyebrow">AT A GLANCE</span>
                    <h2>Platform Overview</h2>
                  </div>
                  <span className="admin-updated-label">
                    <span /> LIVE DATA
                  </span>
                </div>

                <div className="admin-stats-grid">
                  <StatCard
                    icon="♙"
                    label="Total Customers"
                    value={stats.totalUsers}
                    note="Registered accounts"
                    index="01"
                  />
                  <StatCard
                    icon="▣"
                    label="Movie Library"
                    value={stats.totalMovies}
                    note="Movies in database"
                    index="02"
                  />
                  <StatCard
                    icon="▤"
                    label="Total Bookings"
                    value={stats.totalBookings}
                    note="All reservations"
                    index="03"
                  />
                  <StatCard
                    icon="◷"
                    label="Pending Requests"
                    value={stats.pendingBookings}
                    note="Require your attention"
                    index="04"
                    highlight
                  />
                  <StatCard
                    icon="₹"
                    label="Payment Revenue"
                    value={formatCurrency(stats.totalRevenue)}
                    note="Successful payments"
                    index="05"
                  />
                </div>

                <div className="admin-section-title admin-recent-title">
                  <div>
                    <span className="admin-eyebrow">LATEST ACTIVITY</span>
                    <h2>Recent Reservations</h2>
                    <p>Keep track of your latest customer bookings.</p>
                  </div>
                  <button
                    className="admin-outline-button"
                    onClick={() => changeTab("bookings")}
                  >
                    All Bookings <span>→</span>
                  </button>
                </div>

                <BookingTable
                  bookings={bookings.slice(0, 5)}
                  onStatus={handleBookingStatus}
                  processingId={processingId}
                  formatDate={formatDate}
                  formatCurrency={formatCurrency}
                />
              </>
            )}

            {activeTab === "movies" && (
              <>
                <div className="admin-section-title">
                  <div>
                    <span className="admin-eyebrow">CONTENT STUDIO</span>
                    <h2>Your Movie Collection</h2>
                    <p>Add, edit and organize your cinema catalogue.</p>
                  </div>
                  <button
                    className="admin-primary-button"
                    onClick={openAddMovie}
                  >
                    <span>＋</span> Add New Movie
                  </button>
                </div>

                <div className="admin-toolbar">
                  <div className="admin-search-box">
                    <span>⌕</span>
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search by movie, language or genre..."
                    />
                    {search && (
                      <button onClick={() => setSearch("")}>×</button>
                    )}
                  </div>
                  <span className="admin-result-count">
                    {filteredMovies.length} TITLES
                  </span>
                </div>

                <div className="admin-movie-grid">
                  {filteredMovies.map((movie, index) => (
                    <article
                      className="admin-movie-card"
                      key={movie.id}
                      style={{ animationDelay: `${index * 45}ms` }}
                    >
                      <div className="admin-movie-poster">
                        {movie.poster_url ? (
                          <img src={movie.poster_url} alt={movie.title} />
                        ) : (
                          <div className="admin-no-poster">
                            <span>i</span>
                            IMOVIES
                          </div>
                        )}
                        <div className="admin-poster-overlay" />
                        <span
                          className={`admin-status ${
                            movie.movie_status === "active"
                              ? "confirmed"
                              : "cancelled"
                          }`}
                        >
                          {movie.movie_status}
                        </span>
                        <span className="admin-poster-number">
                          #{String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <div className="admin-movie-info">
                        <div className="admin-movie-category">
                          {movie.category || "POPULAR"}
                        </div>
                        <h3>{movie.title}</h3>
                        <p>
                          {movie.language} <span>·</span> {movie.genre}
                        </p>
                        <div className="admin-movie-meta">
                          <strong>{formatCurrency(movie.ticket_price)}</strong>
                          <span>
                            {movie.release_year || "—"} · {movie.duration || "—"}
                          </span>
                        </div>
                        <div className="admin-card-actions">
                          <button onClick={() => openEditMovie(movie)}>
                            Edit Details
                          </button>
                          <button
                            className="delete"
                            onClick={() => handleDeleteMovie(movie.id)}
                            title="Delete movie"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}

                  {filteredMovies.length === 0 && (
                    <EmptyState
                      icon="▣"
                      title="No movies found"
                      text="Try another search or add a new movie to your collection."
                    />
                  )}
                </div>
              </>
            )}

            {activeTab === "bookings" && (
              <>
                <div className="admin-section-title">
                  <div>
                    <span className="admin-eyebrow">RESERVATION DESK</span>
                    <h2>Booking Management</h2>
                    <p>Review reservations and manage booking decisions.</p>
                  </div>
                  <div className="admin-booking-total">
                    <strong>{bookings.length}</strong>
                    <span>TOTAL BOOKINGS</span>
                  </div>
                </div>

                <div className="admin-booking-summary">
                  <MiniStat label="Pending" value={bookings.filter(b => b.booking_status === "pending").length} />
                  <MiniStat label="Confirmed" value={bookings.filter(b => b.booking_status === "confirmed").length} />
                  <MiniStat label="Cancelled" value={bookings.filter(b => b.booking_status === "cancelled").length} />
                </div>

                <div className="admin-toolbar admin-booking-toolbar">
                  <div className="admin-search-box">
                    <span>⌕</span>
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search reference, customer or movie..."
                    />
                  </div>
                  <select
                    value={bookingFilter}
                    onChange={(e) => setBookingFilter(e.target.value)}
                    className="admin-filter-select"
                  >
                    <option value="all">All Bookings</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <BookingTable
                  bookings={filteredBookings}
                  onStatus={handleBookingStatus}
                  processingId={processingId}
                  formatDate={formatDate}
                  formatCurrency={formatCurrency}
                />
              </>
            )}

            {activeTab === "users" && (
              <>
                <div className="admin-section-title">
                  <div>
                    <span className="admin-eyebrow">CUSTOMER DIRECTORY</span>
                    <h2>Registered Customers</h2>
                    <p>View the people who are part of IMovies.</p>
                  </div>
                  <div className="admin-booking-total">
                    <strong>{users.length}</strong>
                    <span>REGISTERED USERS</span>
                  </div>
                </div>

                <div className="admin-toolbar">
                  <div className="admin-search-box">
                    <span>⌕</span>
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search customer name or email..."
                    />
                  </div>
                  <span className="admin-result-count">
                    {filteredUsers.length} CUSTOMERS
                  </span>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>CUSTOMER</th>
                        <th>EMAIL ADDRESS</th>
                        <th>USER ID</th>
                        <th>JOINED</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((user) => (
                        <tr key={user.id}>
                          <td>
                            <div className="admin-user-cell">
                              <span className="admin-user-avatar">
                                {user.full_name?.charAt(0).toUpperCase()}
                              </span>
                              <strong>{user.full_name}</strong>
                            </div>
                          </td>
                          <td>{user.email}</td>
                          <td><span className="admin-id">#{user.id}</span></td>
                          <td>{formatDate(user.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {filteredUsers.length === 0 && (
                    <EmptyState
                      icon="♙"
                      title="No customers found"
                      text="There are no matching registered customers."
                    />
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </main>

      {showMovieForm && (
        <div
          className="admin-modal-overlay"
          onMouseDown={() => !saving && setShowMovieForm(false)}
        >
          <div
            className="admin-modal"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-heading">
              <div>
                <span className="admin-eyebrow">MOVIE CONTENT STUDIO</span>
                <h2>{editingId ? "Edit Movie Details" : "Add New Movie"}</h2>
                <p>Fill in the details for your movie listing.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowMovieForm(false)}
                disabled={saving}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleMovieSubmit}>
              <div className="admin-form-grid">
                <label className="full">
                  Movie Title <Required />
                  <input
                    required
                    value={movieForm.title}
                    onChange={(e) =>
                      setMovieForm({ ...movieForm, title: e.target.value })
                    }
                    placeholder="Enter movie title"
                  />
                </label>

                <label className="full">
                  Movie Description
                  <textarea
                    rows="3"
                    value={movieForm.description}
                    onChange={(e) =>
                      setMovieForm({ ...movieForm, description: e.target.value })
                    }
                    placeholder="Write a short movie description..."
                  />
                </label>

                <label className="full">
                  Poster Image URL
                  <input
                    type="url"
                    value={movieForm.poster_url}
                    onChange={(e) =>
                      setMovieForm({ ...movieForm, poster_url: e.target.value })
                    }
                    placeholder="https://example.com/poster.jpg"
                  />
                </label>

                {movieForm.poster_url && (
                  <div className="admin-poster-preview full">
                    <img
                      src={movieForm.poster_url}
                      alt="Movie poster preview"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                    <span>POSTER PREVIEW</span>
                  </div>
                )}

                <label className="full">
                  Trailer URL
                  <input
                    type="url"
                    value={movieForm.trailer_url}
                    onChange={(e) =>
                      setMovieForm({ ...movieForm, trailer_url: e.target.value })
                    }
                    placeholder="https://..."
                  />
                </label>

                <label>
                  Language <Required />
                  <select
                    value={movieForm.language}
                    onChange={(e) =>
                      setMovieForm({ ...movieForm, language: e.target.value })
                    }
                  >
                    {["Hindi", "English", "Tamil", "Telugu", "Malayalam", "Kannada", "Other"].map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Genre <Required />
                  <input
                    required
                    value={movieForm.genre}
                    onChange={(e) =>
                      setMovieForm({ ...movieForm, genre: e.target.value })
                    }
                    placeholder="Action, Drama..."
                  />
                </label>

                <label>
                  Release Year
                  <input
                    type="number"
                    min="1901"
                    max="2155"
                    value={movieForm.release_year}
                    onChange={(e) =>
                      setMovieForm({ ...movieForm, release_year: e.target.value })
                    }
                    placeholder="2026"
                  />
                </label>

                <label>
                  Duration
                  <input
                    value={movieForm.duration}
                    onChange={(e) =>
                      setMovieForm({ ...movieForm, duration: e.target.value })
                    }
                    placeholder="2h 30m"
                  />
                </label>

                <label>
                  Certificate
                  <select
                    value={movieForm.certificate}
                    onChange={(e) =>
                      setMovieForm({ ...movieForm, certificate: e.target.value })
                    }
                  >
                    {["U", "UA", "A", "S"].map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Category
                  <select
                    value={movieForm.category}
                    onChange={(e) =>
                      setMovieForm({ ...movieForm, category: e.target.value })
                    }
                  >
                    {["POPULAR", "TRENDING", "UPCOMING", "NOW SHOWING"].map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Ticket Price (₹) <Required />
                  <input
                    required
                    type="number"
                    min="1"
                    step="0.01"
                    value={movieForm.ticket_price}
                    onChange={(e) =>
                      setMovieForm({ ...movieForm, ticket_price: e.target.value })
                    }
                  />
                </label>

                {editingId && (
                  <label>
                    Movie Status
                    <select
                      value={movieForm.movie_status}
                      onChange={(e) =>
                        setMovieForm({ ...movieForm, movie_status: e.target.value })
                      }
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </label>
                )}
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="admin-cancel-button"
                  onClick={() => setShowMovieForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Save Changes"
                    : "Publish Movie"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Required() {
  return <span className="admin-required">*</span>;
}

function StatCard({ icon, label, value, note, index, highlight }) {
  return (
    <article className={`admin-stat-card ${highlight ? "highlight" : ""}`}>
      <div className="admin-stat-heading">
        <span>{label}</span>
        <span className="admin-stat-index">{index}</span>
      </div>
      <div className="admin-stat-main">
        <strong>{value}</strong>
        <span className="admin-stat-icon">{icon}</span>
      </div>
      <p>{note}</p>
      <div className="admin-stat-bottom-line" />
    </article>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="admin-mini-stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function EmptyState({ icon, title, text }) {
  return (
    <div className="admin-empty">
      <span>{icon}</span>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

function BookingTable({
  bookings,
  onStatus,
  processingId,
  formatDate,
  formatCurrency,
}) {
  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>BOOKING DETAILS</th>
            <th>CUSTOMER</th>
            <th>MOVIE</th>
            <th>SHOW DATE</th>
            <th>AMOUNT</th>
            <th>PAYMENT</th>
            <th>STATUS</th>
            <th>ACTIONS</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => (
            <tr key={booking.id}>
              <td>
                <strong>{booking.booking_reference || `#${booking.id}`}</strong>
                <small>{booking.total_tickets || 0} tickets</small>
              </td>
              <td>
                <strong>{booking.full_name || "Customer"}</strong>
                <small>{booking.email || "—"}</small>
              </td>
              <td>
                <strong>{booking.movie_title}</strong>
                <small>{booking.theatre_name}</small>
              </td>
              <td>{formatDate(booking.booking_date)}</td>
              <td className="admin-amount">
                {formatCurrency(booking.total_amount)}
              </td>
              <td>
                <span className={`admin-payment-status ${booking.payment_status || "pending"}`}>
                  {booking.payment_status || "pending"}
                </span>
              </td>
              <td>
                <span className={`admin-status ${booking.booking_status}`}>
                  {booking.booking_status}
                </span>
              </td>
              <td>
                {processingId === booking.id ? (
                  <span className="admin-processing">Processing...</span>
                ) : booking.booking_status === "pending" ? (
                  <div className="admin-booking-actions">
                    <button
                      className="approve"
                      onClick={() => onStatus(booking.id, "confirmed")}
                    >
                      Confirm
                    </button>
                    <button
                      className="decline"
                      onClick={() => onStatus(booking.id, "cancelled")}
                    >
                      Decline
                    </button>
                  </div>
                ) : booking.booking_status === "confirmed" ? (
                  <button
                    className="admin-refund-button"
                    onClick={() =>
                      onStatus(
                        booking.id,
                        "cancelled",
                        booking.payment_status === "success"
                      )
                    }
                  >
                    Cancel & Refund
                  </button>
                ) : (
                  <span className="admin-action-dash">Completed</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {bookings.length === 0 && (
        <EmptyState
          icon="▤"
          title="No bookings found"
          text="New customer reservations will appear here."
        />
      )}
    </div>
  );
}