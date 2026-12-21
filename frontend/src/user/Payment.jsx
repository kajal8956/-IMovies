
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../styles/payment.css";
import API_URL from "../services/api";

const money = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const paymentMethods = [
  { id: "upi", name: "UPI", detail: "Google Pay, PhonePe, Paytm", icon: "◈" },
  { id: "card", name: "Cards", detail: "Credit or Debit Card", icon: "▤" },
  { id: "netbanking", name: "Net Banking", detail: "All major banks", icon: "▥" },
  { id: "wallet", name: "Wallets", detail: "Digital wallet payment", icon: "▣" },
];

function Payment() {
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
    totalAmount = 0,
  } = booking;

  const [method, setMethod] = useState("upi");
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [bank, setBank] = useState("");
  const [wallet, setWallet] = useState("");
  const [processing, setProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [transactionId, setTransactionId] = useState("");
  const [savedBooking, setSavedBooking] = useState(null);
  const [error, setError] = useState("");

  const movieTitle =
    typeof movie === "string"
      ? movie
      : movie?.title || movie?.name || "Movie";

  const poster =
    typeof movie === "object"
      ? movie?.poster || movie?.image || movie?.posterUrl || ""
      : "";

  const movieId =
    typeof movie === "object"
      ? movie?.id || movie?._id || movie?.movieId || null
      : null;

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
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  })();

  const toDatabaseDate = () => {
    if (/^\d{4}-\d{2}-\d{2}/.test(String(date))) {
      return String(date).slice(0, 10);
    }

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "";

    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, "0");
    const day = String(parsed.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const ticketAmount = Number(totalAmount) || 0;
  const convenienceFee = Math.round(ticketAmount * 0.02 * 100) / 100;
  const finalAmount = ticketAmount + convenienceFee;

  const getSeatDetail = (seat) => {
    const seatId =
      typeof seat === "object"
        ? seat?.id || seat?.seatNumber || seat?.number
        : seat;

    return seatDetails.find(
      (item) =>
        item?.id === seatId ||
        item?.seatNumber === seatId ||
        item?.number === seatId
    );
  };

  const getSeatLabel = (seat, index) =>
    typeof seat === "object"
      ? seat?.id || seat?.seatNumber || seat?.number || `Seat ${index + 1}`
      : seat;

  const getTicketDetails = () => {
    const seatPrices = selectedSeats.map((seat) => {
      const detail = getSeatDetail(seat);

      const price = Number(
        (typeof seat === "object" &&
          (seat?.ticketPrice ?? seat?.price)) ??
        detail?.ticketPrice ??
        detail?.price
      );

      return Number.isFinite(price) && price > 0 ? price : null;
    });

    const allPricesAvailable = seatPrices.every(
      (price) => price !== null
    );

    let prices;

    if (allPricesAvailable) {
      prices = seatPrices;
    } else {
      const totalCents = Math.round(ticketAmount * 100);
      const baseCents = Math.floor(totalCents / selectedSeats.length);
      let remainingCents = totalCents;

      prices = selectedSeats.map((_, index) => {
        const amount =
          index === selectedSeats.length - 1
            ? remainingCents
            : baseCents;

        remainingCents -= amount;

        return amount / 100;
      });
    }

    return selectedSeats.map((seat, index) => {
      const detail = getSeatDetail(seat);

      return {
        seatNumber: String(getSeatLabel(seat, index)),
        seatType:
          (typeof seat === "object" &&
            (seat?.seatType || seat?.type)) ||
          detail?.seatType ||
          detail?.category ||
          "Standard",
        price: prices[index],
      };
    });
  };

  const getPaymentMethodName = () => {
    if (method === "wallet" && wallet) return wallet;

    return (
      paymentMethods.find((item) => item.id === method)?.name || "UPI"
    );
  };

  if (
    !movie ||
    !theatre ||
    !date ||
    !show ||
    !selectedSeats.length
  ) {
    return (
      <div className="payment-invalid">
        <div className="invalid-icon">!</div>
        <span className="payment-eyebrow">BOOKING INFORMATION</span>
        <h2>Payment details unavailable</h2>
        <p>
          Please select your movie, show and seats before proceeding to
          checkout.
        </p>
        <button onClick={() => navigate("/")}>Back to Movies</button>
      </div>
    );
  }

  // ==========================================
  // SAVE BOOKING THROUGH BACKEND API
  // ==========================================

  const handlePayment = async () => {
    if (processing || paymentSuccess) return;

    setError("");

    const token =
      localStorage.getItem("imoviesToken") ||
      sessionStorage.getItem("imoviesToken");

    if (!token) {
      setError("Your login session has expired. Please login again.");
      return;
    }

    const databaseDate = toDatabaseDate();

    if (!databaseDate) {
      setError("Invalid booking date. Please select your show again.");
      return;
    }

    if (method === "wallet" && !wallet) {
      setError("Please select a wallet.");
      return;
    }

    const newTransactionId = `IMV${Date.now().toString().slice(-10)}`;

    const ticketDetails = getTicketDetails();

    const payload = {
      movieId,
      movieTitle,
      moviePoster: poster,
      theatreName,
      bookingDate: databaseDate,
      showTime: show,
      selectedSeats: ticketDetails,
      ticketAmount,
      convenienceFee,
      totalAmount: finalAmount,
      transactionId: newTransactionId,
      paymentMethod: getPaymentMethodName(),
    };

    try {
      setProcessing(true);

      const response = await fetch(
        `${API_URL}/bookings`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Booking could not be completed."
        );
      }

      setTransactionId(newTransactionId);
      setSavedBooking(result.booking);
      setPaymentSuccess(true);

    } catch (err) {
      console.error("Booking API Error:", err);
      setError(err.message || "Unable to save your booking.");

    } finally {
      setProcessing(false);
    }
  };

  const handleMethodChange = (id) => {
    setMethod(id);
    setError("");
  };

  const handleCardNumber = (value) => {
    setCardNumber(
      value
        .replace(/\D/g, "")
        .slice(0, 16)
        .replace(/(.{4})/g, "$1 ")
        .trim()
    );
  };

  const handleExpiry = (value) => {
    const digits = value.replace(/\D/g, "").slice(0, 4);

    setExpiry(
      digits.length > 2
        ? `${digits.slice(0, 2)}/${digits.slice(2)}`
        : digits
    );
  };

  return (
    <div className="payment-page">
      <header className="payment-header">
        <div className="payment-header-inner">
          <button
            className="payment-back"
            onClick={() => navigate(-1)}
            aria-label="Go back"
          >
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M19 12H5M12 19l-7-7 7-7"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <button className="payment-brand" onClick={() => navigate("/")}>
            <span>i</span> IMOVIES
          </button>

          <div className="payment-progress">
            <div className="progress-step done">
              <span>✓</span>
              <small>MOVIE</small>
            </div>
            <i className="progress-line done-line" />
            <div className="progress-step done">
              <span>✓</span>
              <small>SEATS</small>
            </div>
            <i className={`progress-line ${paymentSuccess ? "done-line" : "active-line"}`} />
            <div className={`progress-step ${paymentSuccess ? "done" : "current"}`}>
              <span>{paymentSuccess ? "✓" : "3"}</span>
              <small>PAYMENT</small>
            </div>
          </div>

          <div className="payment-secure">
            <svg viewBox="0 0 24 24" fill="none">
              <rect
                x="5"
                y="10"
                width="14"
                height="11"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <path
                d="M8 10V7a4 4 0 0 1 8 0v3"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
            <span>CHECKOUT</span>
          </div>
        </div>
      </header>

      <main className="payment-container">
        {!paymentSuccess ? (
          <>
            <div className="payment-heading">
              <div>
                <span className="payment-eyebrow">ALMOST THERE</span>
                <h1>Complete your booking<span>.</span></h1>
                <p>
                  Choose your preferred payment method and confirm your
                  tickets.
                </p>
              </div>

              <div className="payment-step-number">
                <strong>03</strong>
                <span>FINAL STEP</span>
              </div>
            </div>

            <div className="payment-layout">
              <section className="payment-main-card">
                <div className="payment-card-heading">
                  <div>
                    <span className="payment-eyebrow">PAYMENT METHOD</span>
                    <h2>Choose how to pay</h2>
                    <p>Select one of the available payment options.</p>
                  </div>
                  <span className="payment-heading-icon">₹</span>
                </div>

                <div className="payment-methods">
                  {paymentMethods.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      className={`payment-method ${
                        method === item.id ? "selected" : ""
                      }`}
                      onClick={() => handleMethodChange(item.id)}
                    >
                      <span className="method-icon">{item.icon}</span>

                      <span className="method-text">
                        <strong>{item.name}</strong>
                        <small>{item.detail}</small>
                      </span>

                      <span className="method-radio">
                        {method === item.id && <i />}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="payment-form-area" key={method}>
                  {method === "upi" && (
                    <div className="payment-fields">
                      <div className="payment-field-heading">
                        <h3>UPI payment</h3>
                        <p>
                          Enter a UPI ID or continue without entering
                          details.
                        </p>
                      </div>

                      <label htmlFor="upiId">UPI ID <span>OPTIONAL</span></label>
                      <input
                        id="upiId"
                        type="text"
                        placeholder="example@upi"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                      />

                      <div className="upi-supported">
                        <span>G Pay</span>
                        <span>PhonePe</span>
                        <span>Paytm</span>
                        <span>BHIM</span>
                      </div>
                    </div>
                  )}

                  {method === "card" && (
                    <div className="payment-fields">
                      <div className="payment-field-heading">
                        <h3>Card payment</h3>
                        <p>
                          Demo mode: do not enter real card information.
                        </p>
                      </div>

                      <label htmlFor="cardName">Cardholder name <span>OPTIONAL</span></label>
                      <input
                        id="cardName"
                        type="text"
                        placeholder="Name on card"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                      />

                      <label htmlFor="cardNumber">Card number <span>OPTIONAL</span></label>
                      <input
                        id="cardNumber"
                        type="text"
                        inputMode="numeric"
                        maxLength={19}
                        placeholder="1234 5678 9012 3456"
                        value={cardNumber}
                        onChange={(e) => handleCardNumber(e.target.value)}
                      />

                      <div className="payment-input-row">
                        <div>
                          <label htmlFor="expiry">Expiry date</label>
                          <input
                            id="expiry"
                            type="text"
                            placeholder="MM/YY"
                            maxLength={5}
                            value={expiry}
                            onChange={(e) => handleExpiry(e.target.value)}
                          />
                        </div>

                        <div>
                          <label htmlFor="cvv">CVV</label>
                          <input
                            id="cvv"
                            type="password"
                            inputMode="numeric"
                            placeholder="•••"
                            maxLength={3}
                            value={cvv}
                            onChange={(e) =>
                              setCvv(
                                e.target.value.replace(/\D/g, "").slice(0, 3)
                              )
                            }
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {method === "netbanking" && (
                    <div className="payment-fields">
                      <div className="payment-field-heading">
                        <h3>Net Banking</h3>
                        <p>
                          Select your preferred bank for this demo checkout.
                        </p>
                      </div>

                      <label htmlFor="bank">Select bank <span>OPTIONAL</span></label>
                      <select
                        id="bank"
                        value={bank}
                        onChange={(e) => setBank(e.target.value)}
                      >
                        <option value="">Choose your bank</option>
                        <option value="SBI">State Bank of India</option>
                        <option value="HDFC">HDFC Bank</option>
                        <option value="ICICI">ICICI Bank</option>
                        <option value="Axis">Axis Bank</option>
                        <option value="Kotak">Kotak Mahindra Bank</option>
                        <option value="PNB">Punjab National Bank</option>
                      </select>
                    </div>
                  )}

                  {method === "wallet" && (
                    <div className="payment-fields">
                      <div className="payment-field-heading">
                        <h3>Digital wallet</h3>
                        <p>Choose a wallet to continue with demo payment.</p>
                      </div>

                      <div className="wallet-options">
                        {["Paytm", "Amazon Pay", "Mobikwik"].map((item) => (
                          <button
                            type="button"
                            key={item}
                            className={wallet === item ? "wallet-active" : ""}
                            onClick={() => setWallet(item)}
                          >
                            <span>{item}</span>
                            <i>{wallet === item ? "✓" : "+"}</i>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {error && (
                  <div className="payment-error" role="alert">
                    {error}
                  </div>
                )}

                <div className="payment-action-area">
                  <button
                    type="button"
                    className="payment-pay-button"
                    onClick={handlePayment}
                    disabled={processing}
                  >
                    <span>
                      {processing ? (
                        <>
                          <i className="payment-spinner" />
                          Saving booking...
                        </>
                      ) : (
                        "Confirm booking"
                      )}
                    </span>
                    <strong>{money(finalAmount)} <span>→</span></strong>
                  </button>

                  <p className="payment-protected">
                    <svg viewBox="0 0 24 24" fill="none">
                      <path
                        d="M12 3 19 6v5c0 4.5-3 7.7-7 10-4-2.3-7-5.5-7-10V6l7-3Z"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                      <path
                        d="m9 12 2 2 4-4"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    DEMO CHECKOUT · No real money charged
                  </p>
                </div>
              </section>

              <aside className="payment-summary">
                <div className="summary-heading">
                  <div>
                    <span className="payment-eyebrow">YOUR ORDER</span>
                    <h2>Booking summary</h2>
                  </div>
                  <span className="summary-ticket-icon">▤</span>
                </div>

                <div className="summary-movie">
                  <div className="summary-poster">
                    {poster ? (
                      <img src={poster} alt={movieTitle} />
                    ) : (
                      <span>IM</span>
                    )}
                  </div>

                  <div className="summary-movie-info">
                    <strong>{movieTitle}</strong>
                    <span>{theatreName}</span>
                    <small>{formattedDate} · {show}</small>
                  </div>
                </div>

                <div className="summary-divider">
                  <span />
                  <span />
                </div>

                <div className="summary-section">
                  <div className="summary-section-title">
                    <strong>Selected seats</strong>
                    <span>{selectedSeats.length} tickets</span>
                  </div>

                  <div className="summary-seat-list">
                    {selectedSeats.map((seat, index) => {
                      const seatLabel = getSeatLabel(seat, index);
                      const detail = getSeatDetail(seat);

                      return (
                        <div className="summary-seat" key={`${seatLabel}-${index}`}>
                          <span>{seatLabel}</span>
                          <small>{detail?.category || "Selected"}</small>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="summary-divider">
                  <span />
                  <span />
                </div>

                <div className="summary-price-list">
                  <div>
                    <span>Ticket price</span>
                    <strong>{money(ticketAmount)}</strong>
                  </div>
                  <div>
                    <span>Convenience fee</span>
                    <strong>{money(convenienceFee)}</strong>
                  </div>
                </div>

                <div className="summary-grand-total">
                  <div>
                    <strong>Total payable</strong>
                    <small>Inclusive of displayed fees</small>
                  </div>
                  <strong>{money(finalAmount)}</strong>
                </div>

                <div className="summary-assurance">
                  <span>✓</span>
                  <p>Your selected seats are ready for confirmation.</p>
                </div>
              </aside>
            </div>
          </>
        ) : (
          <section className="payment-success">
            <div className="success-confetti success-confetti-one" />
            <div className="success-confetti success-confetti-two" />

            <div className="success-check-wrap">
              <div className="success-check">
                <svg viewBox="0 0 52 52" fill="none">
                  <path
                    d="m14 27 8 8 17-18"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            <span className="payment-eyebrow">BOOKING CONFIRMED</span>
            <h1>Booking Successful<span>!</span></h1>
            <p className="success-description">
              Your booking has been saved successfully.
              Get ready for a great movie experience.
            </p>

            <div className="success-amount">
              <small>AMOUNT PAID</small>
              <strong>{money(finalAmount)}</strong>
            </div>

            <div className="success-ticket">
              <div className="success-ticket-top">
                <div>
                  <span className="payment-eyebrow">BOOKING DETAILS</span>
                  <h2>{movieTitle}</h2>
                  <p>{theatreName}</p>
                </div>
                <div className="success-ticket-logo">
                  <span>i</span>
                  IMOVIES
                </div>
              </div>

              <div className="success-ticket-info">
                <div>
                  <small>DATE</small>
                  <strong>{formattedDate}</strong>
                </div>
                <div>
                  <small>SHOW TIME</small>
                  <strong>{show}</strong>
                </div>
                <div>
                  <small>SEATS</small>
                  <strong>
                    {selectedSeats.map((seat, index) =>
                      getSeatLabel(seat, index)
                    ).join(", ")}
                  </strong>
                </div>
                <div>
                  <small>PAYMENT METHOD</small>
                  <strong>{getPaymentMethodName()}</strong>
                </div>
              </div>

              <div className="success-ticket-divider">
                <span />
                <span />
              </div>

              <div className="success-transaction">
                <div>
                  <small>BOOKING REFERENCE</small>
                  <strong>
                    {savedBooking?.bookingReference || transactionId}
                  </strong>
                </div>
                <span className="success-status">CONFIRMED</span>
              </div>
            </div>

            <button
              className="success-home-button"
              onClick={() =>
                navigate("/e-ticket", {
                  state: {
                    ...booking,
                    ...savedBooking,
                    bookingId: savedBooking?.id,
                    bookingReference: savedBooking?.bookingReference,
                    selectedSeats,
                    seatDetails,
                    transactionId,
                    paymentMethod: getPaymentMethodName(),
                    finalAmount,
                  },
                })
              }
            >
              View E-Ticket <span>→</span>
            </button>
          </section>
        )}

        <footer className="payment-bottom-note">
          <span>IMOVIES</span>
          <p>Enjoy the show. We'll take care of the rest.</p>
          <span>© 2026</span>
        </footer>
      </main>
    </div>
  );
}

export default Payment;