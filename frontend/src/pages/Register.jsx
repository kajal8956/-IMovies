
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/register.css";
import registerImage from "../assets/register.webp";
import API_URL from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    agree: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [notification]);

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const showToast = (type, message) => {
    setNotification({ type, message });
  };

  // Registration API Integration
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      showToast("error", "Please complete all required fields.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.email)) {
      showToast("error", "Please enter a valid email address.");
      return;
    }

    // Prevent admin registration
    if (formData.email.trim().toLowerCase() === "admin@gmail.com") {
      showToast("error", "Admin account cannot be registered here.");
      return;
    }

    if (formData.password.length < 8) {
      showToast("error", "Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      showToast("error", "Your passwords do not match.");
      return;
    }

    if (!formData.agree) {
      showToast("error", "Please accept the terms to continue.");
      return;
    }

    setLoading(true);
    setNotification(null);

    try {
        const response = await fetch(
            `${API_URL}/auth/register`,
          {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(
          "error",
          data.message || "Registration failed. Please try again."
        );
        return;
      }

      showToast(
        "success",
        "Account created successfully! Redirecting to login..."
      );

      setFormData({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
        agree: false,
      });

      setTimeout(() => {
        navigate("/login");
      }, 1800);

    } catch (error) {
      console.error("Registration Error:", error);

      showToast(
        "error",
        "Unable to connect to server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-page">
      <div className="register-background">
        <img
          src={registerImage}
          alt="Premium cinema auditorium"
          className="register-background-image"
        />
      </div>

      <div className="register-background-overlay" />
      <div className="register-noise" />

      {notification && (
        <div
          className={`register-toast ${
            notification.type === "success"
              ? "register-toast-success"
              : "register-toast-error"
          }`}
        >
          <div className="toast-icon">
            {notification.type === "success" ? (
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="m5 12 4 4L19 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 8v5m0 3h.01M10.3 3.8 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.8a2 2 0 0 0-3.4 0Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </div>

          <div className="toast-content">
            <strong>
              {notification.type === "success" ? "All set!" : "Attention"}
            </strong>
            <span>{notification.message}</span>
          </div>

          <button
            className="toast-close"
            type="button"
            onClick={() => setNotification(null)}
            aria-label="Close notification"
          >
            ×
          </button>
        </div>
      )}

      <header className="register-header">
        <Link to="/" className="register-logo">
          I<span>MOVIES</span>
          <i>.</i>
        </Link>

        <Link to="/" className="register-home">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1V10Z"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>Home</span>
        </Link>
      </header>

      <section className="register-main">
        <div className="register-intro">
          <div className="intro-eyebrow">
            <span className="intro-line" />
            YOUR CINEMA EXPERIENCE
          </div>

          <h1>
            Every great story
            <br />
            begins <span>with you.</span>
          </h1>

          <p>
            Discover unforgettable stories, explore the latest releases
            and make every movie night special.
          </p>

          <div className="intro-bottom">
            <span className="intro-dot" />
            YOUR SEAT TO UNFORGETTABLE STORIES
          </div>
        </div>

        <div className="register-card">
          <div className="register-card-top">
            <div className="card-overline">
              <span />
              CREATE YOUR ACCOUNT
            </div>

            <h2>Join the experience.</h2>

            <p>
              Create your account and get closer to the movies you love.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="register-form">
            <div className="register-field">
              <label htmlFor="fullName">Full Name</label>

              <div className="register-input-wrap">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M20 21a8 8 0 0 0-16 0m8-10a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>

                <input
                  id="fullName"
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  autoComplete="name"
                />
              </div>
            </div>

            <div className="register-field">
              <label htmlFor="email">Email Address</label>

              <div className="register-input-wrap">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect
                    x="3"
                    y="5"
                    width="18"
                    height="14"
                    rx="2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="m3 7 9 6 9-6"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>

                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="register-field">
              <label htmlFor="password">Password</label>

              <div className="register-input-wrap">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect
                    x="4"
                    y="10"
                    width="16"
                    height="11"
                    rx="2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a strong password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" fill="none">
                      <path
                        d="M3 3 21 21M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.7 10.7 0 0 1 12 5c5 0 8.5 4.5 9.5 7-.4 1.1-1.2 2.2-2.2 3.2M6.2 6.2C3.9 7.7 2.8 9.7 2.5 12c.5 1.2 1.5 2.5 3 3.6A10.3 10.3 0 0 0 12 19c1.2 0 2.3-.2 3.3-.6"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none">
                      <path
                        d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      />
                      <circle
                        cx="12"
                        cy="12"
                        r="3"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      />
                    </svg>
                  )}
                </button>
              </div>

              <span className="register-hint">
                Use at least 8 characters.
              </span>
            </div>

            <div className="register-field">
              <label htmlFor="confirmPassword">Confirm Password</label>

              <div className="register-input-wrap">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect
                    x="4"
                    y="10"
                    width="16"
                    height="11"
                    rx="2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>

                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? (
                    <svg viewBox="0 0 24 24" fill="none">
                      <path
                        d="M3 3 21 21M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.7 10.7 0 0 1 12 5c5 0 8.5 4.5 9.5 7-.4 1.1-1.2 2.2-2.2 3.2M6.2 6.2C3.9 7.7 2.8 9.7 2.5 12c.5 1.2 1.5 2.5 3 3.6A10.3 10.3 0 0 0 12 19c1.2 0 2.3-.2 3.3-.6"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none">
                      <path
                        d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      />
                      <circle
                        cx="12"
                        cy="12"
                        r="3"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <label className="register-terms">
              <input
                type="checkbox"
                name="agree"
                checked={formData.agree}
                onChange={handleChange}
              />

              <span className="custom-checkbox">
                <svg viewBox="0 0 16 16" fill="none">
                  <path
                    d="m3 8 3 3 7-7"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>

              <span>
                I agree to the <a href="#terms">Terms of Service</a> and{" "}
                <a href="#privacy">Privacy Policy</a>.
              </span>
            </label>

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              <span>{loading ? "Creating account..." : "Create Account"}</span>

              {!loading && (
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 12h14m-6-6 6 6-6 6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}

              {loading && <span className="register-spinner" />}
            </button>
          </form>

          <div className="register-login">
            Already have an account?
            <Link to="/login"> Sign in</Link>
          </div>

          <div className="register-card-footer">
            <span>SECURE ACCOUNT</span>
            <span className="footer-separator" />
            <span>MADE FOR MOVIE LOVERS</span>
          </div>
        </div>
      </section>

      {/* <footer className="register-footer">
        <span>© 2026 IMOVIES. ALL RIGHTS RESERVED.</span>
        <span>YOUR STORY. YOUR SCREEN.</span>
      </footer> */}
    </main>
  );
}

export default Register;