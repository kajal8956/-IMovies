import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Ticket,
  CalendarDays,
  Clock3,
  MapPin,
  CreditCard,
  ArrowUpRight,
  Clapperboard,
  RefreshCw,
  Armchair,
  Film,
  ShieldCheck,
  Receipt,
  Home,
  CheckCircle2,
  XCircle,
  LayoutGrid,
} from "lucide-react";
import "../styles/bookingDetails.css";
import API_URL from "../services/api";

const API = API_URL;

export default function BookingDetails() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const getToken = () =>
    localStorage.getItem("imoviesToken") ||
    sessionStorage.getItem("imoviesToken");

  const loadBookings = async (refresh = false) => {
    try {
      refresh ? setRefreshing(true) : setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        navigate("/login");
        return;
      }

      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      const response = await axios.get(
        `${API}/bookings/my-bookings`,
        config
      );

      const list = response.data.bookings || [];

      const detailedBookings = await Promise.all(
        list.map(async (booking) => {
          try {
            const result = await axios.get(
              `${API}/bookings/${booking.booking_reference}`,
              config
            );

            return {
              ...booking,
              tickets: result.data.booking.tickets || [],
            };
          } catch {
            return { ...booking, tickets: [] };
          }
        })
      );

      setBookings(detailedBookings);
    } catch (err) {
      if ([401, 403].includes(err.response?.status)) {
        localStorage.removeItem("imoviesToken");
        sessionStorage.removeItem("imoviesToken");
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to load your booking history."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const categories = [
    { id: "all", label: "All Bookings", icon: LayoutGrid },
    { id: "confirmed", label: "Confirmed", icon: CheckCircle2 },
    { id: "cancelled", label: "Cancelled", icon: XCircle },
  ];

  const filteredBookings = useMemo(() => {
    if (category === "all") return bookings;

    return bookings.filter(
      (booking) => booking.booking_status === category
    );
  }, [bookings, category]);

  const counts = {
    all: bookings.length,
    confirmed: bookings.filter(
      (booking) => booking.booking_status === "confirmed"
    ).length,
    cancelled: bookings.filter(
      (booking) => booking.booking_status === "cancelled"
    ).length,
  };

  const totalSpent = bookings.reduce(
    (sum, booking) => sum + Number(booking.total_amount || 0),
    0
  );

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });

  // Open ETicket.jsx directly
  const viewTicket = (booking) => {
    navigate("/ETicket", {
      state: {
        ...booking,
        bookingId: booking.id,
        bookingReference: booking.booking_reference,
        movie: {
          title: booking.movie_title,
          poster: booking.movie_poster,
        },
        movieTitle: booking.movie_title,
        moviePoster: booking.movie_poster,
        theatreName: booking.theatre_name,
        bookingDate: booking.booking_date,
        showTime: booking.show_time,
        totalAmount: booking.total_amount,
        totalTickets: booking.total_tickets,
        selectedSeats: (booking.tickets || []).map((ticket) => ({
          seatNumber: ticket.seat_number,
          seatType: ticket.seat_type,
          price: ticket.ticket_price,
          ticketId: ticket.ticket_id,
          ticketStatus: ticket.ticket_status,
        })),
        transactionId: booking.transaction_id,
        paymentMethod: booking.payment_method,
        paymentStatus: booking.payment_status,
      },
    });
  };

  return (
    <main className="booking-history-page">
      <div className="booking-history-container">

        {/* HEADER */}
        <header className="bh-header">
          <div className="bh-heading-content">
            <div className="bh-eyebrow">
              <span />
              YOUR CINEMA JOURNEY
            </div>

            <h1>
              My <span>Bookings</span>
            </h1>

            <p>
              Manage your movie bookings and access your tickets.
            </p>
          </div>

          <div className="bh-header-actions">
            <button
              className="bh-home-btn"
              onClick={() => navigate("/userhome")}
            >
              <Home size={16} />
              Home
            </button>

            <button
              className={`bh-refresh ${refreshing ? "is-refreshing" : ""}`}
              onClick={() => loadBookings(true)}
              disabled={loading || refreshing}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </header>

        {/* SUMMARY */}
        <section className="bh-summary">
          <div className="bh-summary-card">
            <div className="bh-summary-icon">
              <Ticket size={22} />
            </div>
            <div>
              <span>Total Bookings</span>
              <h2>{loading ? "—" : counts.all}</h2>
            </div>
          </div>

          <div className="bh-summary-card">
            <div className="bh-summary-icon">
              <ShieldCheck size={22} />
            </div>
            <div>
              <span>Confirmed</span>
              <h2>{loading ? "—" : counts.confirmed}</h2>
            </div>
          </div>

          <div className="bh-summary-card">
            <div className="bh-summary-icon">
              <Receipt size={22} />
            </div>
            <div>
              <span>Total Spent</span>
              <h2>{loading ? "—" : formatAmount(totalSpent)}</h2>
            </div>
          </div>
        </section>

        {/* CATEGORIES */}
        <section className="bh-bookings-section">
          <div className="bh-section-heading">
            <div>
              <span className="bh-section-label">YOUR COLLECTION</span>
              <h2>Booking History</h2>
            </div>

            <span className="bh-count">
              {filteredBookings.length} RESULTS
            </span>
          </div>

          <div className="bh-categories">
            {categories.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  className={`bh-category ${
                    category === item.id ? "active" : ""
                  }`}
                  onClick={() => setCategory(item.id)}
                >
                  <Icon size={16} />
                  {item.label}
                  <span>{counts[item.id]}</span>
                </button>
              );
            })}
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="bh-loading">
              <div className="bh-spinner" />
              <h3>Preparing your cinema history</h3>
              <p>Fetching your bookings and tickets...</p>
            </div>
          ) : error ? (
            <div className="bh-empty">
              <div className="bh-empty-icon">
                <Ticket size={32} />
              </div>
              <h3>Unable to load bookings</h3>
              <p>{error}</p>
              <button onClick={() => loadBookings()}>
                Try Again
              </button>
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="bh-empty">
              <div className="bh-empty-icon">
                <Clapperboard size={34} />
              </div>
              <h3>
                {category === "all"
                  ? "Your story starts here"
                  : `No ${category} bookings`}
              </h3>
              <p>
                {category === "all"
                  ? "You haven't booked any movies yet. Your tickets will appear here."
                  : "There are no bookings in this category right now."}
              </p>

              {category === "all" && (
                <button onClick={() => navigate("/userhome")}>
                  Explore Movies <ArrowUpRight size={16} />
                </button>
              )}
            </div>
          ) : (
            <div className="bh-booking-list">
              {filteredBookings.map((booking, index) => (
                <article
                  className="bh-card"
                  key={booking.id}
                  style={{ animationDelay: `${index * 90}ms` }}
                >
                  <div className="bh-card-poster">
                    {booking.movie_poster ? (
                      <img
                        src={booking.movie_poster}
                        alt={booking.movie_title}
                      />
                    ) : (
                      <div className="bh-poster-fallback">
                        <Film size={40} />
                      </div>
                    )}

                    <div className="bh-poster-overlay">
                      <span>IMOVIES</span>
                    </div>
                  </div>

                  <div className="bh-card-content">
                    <div className="bh-card-top">
                      <div className="bh-movie-heading">
                        <span className="bh-reference">
                          BOOKING ID · {booking.booking_reference}
                        </span>
                        <h3>{booking.movie_title}</h3>
                      </div>

                      <span
                        className={`bh-status ${
                          booking.booking_status === "confirmed"
                            ? "confirmed"
                            : "cancelled"
                        }`}
                      >
                        <span />
                        {booking.booking_status}
                      </span>
                    </div>

                    <div className="bh-details-grid">
                      <div className="bh-detail">
                        <MapPin size={17} />
                        <div>
                          <span>Cinema</span>
                          <strong>{booking.theatre_name}</strong>
                        </div>
                      </div>

                      <div className="bh-detail">
                        <CalendarDays size={17} />
                        <div>
                          <span>Show Date</span>
                          <strong>{formatDate(booking.booking_date)}</strong>
                        </div>
                      </div>

                      <div className="bh-detail">
                        <Clock3 size={17} />
                        <div>
                          <span>Show Time</span>
                          <strong>{booking.show_time}</strong>
                        </div>
                      </div>

                      <div className="bh-detail">
                        <Armchair size={17} />
                        <div>
                          <span>Seat Numbers</span>
                          <strong>
                            {booking.tickets?.length
                              ? booking.tickets
                                  .map((ticket) => ticket.seat_number)
                                  .join(", ")
                              : `${booking.total_tickets} Tickets`}
                          </strong>
                        </div>
                      </div>
                    </div>

                    <div className="bh-card-footer">
                      <div className="bh-payment-details">
                        <div>
                          <span>Amount Paid</span>
                          <strong className="bh-amount">
                            {formatAmount(booking.total_amount)}
                          </strong>
                        </div>

                        <div>
                          <span>Payment Method</span>
                          <strong>
                            <CreditCard size={14} />
                            {booking.payment_method || "N/A"}
                          </strong>
                        </div>
                      </div>

                      <button
                        className="bh-ticket-btn"
                        onClick={() => viewTicket(booking)}
                        disabled={
                          booking.booking_status !== "confirmed" ||
                          !booking.tickets?.length
                        }
                      >
                        <Ticket size={17} />
                        View Ticket
                        <ArrowUpRight size={16} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="bh-footer">
          <Film size={15} />
          <span>MADE FOR MOVIE LOVERS</span>
          <span className="bh-footer-dot" />
          <span>IMOVIES</span>
        </footer>
      </div>
    </main>
  );
}