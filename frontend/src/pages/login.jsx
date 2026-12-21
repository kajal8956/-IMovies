
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/auth.css";
import API_URL from "../services/api";

export default function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notification, setNotification] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!notification) return;

    const timer = window.setTimeout(() => {
      setNotification("");
    }, 2800);

    return () => window.clearTimeout(timer);
  }, [notification]);

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { email, password, rememberMe } = formData;

    if (!email.trim() || !password.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || "Invalid email or password.");
        return;
      }

      // Save login information according to Remember Me
      if (data.token) {
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem("imoviesToken", data.token);
        storage.setItem("imoviesUser", JSON.stringify(data.user));
      }

      setNotification("You're signed in successfully. Enjoy your movies!");

      // Redirect according to user role
      window.setTimeout(() => {
        if (data.user.role === "admin") {
          navigate("/admin-dashboard");
        } else {
          navigate("/user-home");
        }
      }, 1200);

    } catch (err) {
      console.error("Login Error:", err);
      setError("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    setNotification("Password recovery will be available soon.");
  };

  return (
    <main className="login-page">
      <div className="login-background" />
      <div className="login-overlay" />
      <div className="login-grain" />

      <header className="login-header">
        <Link to="/" className="login-brand">
          <span className="brand-mark">i</span>
          <span className="brand-name">
            IMOVIES<span className="brand-dot">.</span>
          </span>
        </Link>

        <Link to="/" className="login-home">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M3 10.8 12 3l9 7.8M5.5 9.5V21h13V9.5M9.5 21v-7h5v7"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>Home</span>
        </Link>
      </header>

      <section className="login-content">
        <div className="login-wrapper">

          <div className="login-intro">
            <span className="intro-overline">
              <span className="intro-line" />
              THE IMOVIES EXPERIENCE
              <span className="intro-line" />
            </span>

            <h1>
              Your story.
              <span> Your screen.</span>
            </h1>
          </div>

          <div className="login-card">
            <div className="card-heading">
              <div>
                <h2>Sign in</h2>
              </div>

              <div className="card-heading-icon">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M4.5 20c.8-3.5 3.4-5.3 7.5-5.3s6.7 1.8 7.5 5.3"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            <div className="card-separator" />

            <form className="login-form" onSubmit={handleSubmit}>
              <div className="login-field">
                <label htmlFor="email">EMAIL ADDRESS</label>

                <div className="login-input-wrap">
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <rect
                      x="3"
                      y="5"
                      width="18"
                      height="14"
                      rx="2.5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    />
                    <path
                      d="m4 7 8 6 8-6"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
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

              <div className="login-field">
                <div className="login-label-row">
                  <label htmlFor="password">PASSWORD</label>

                  <button
                    type="button"
                    className="login-forgot"
                    onClick={handleForgotPassword}
                  >
                    Forgot password?
                  </button>
                </div>

                <div className="login-input-wrap">
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <rect
                      x="4"
                      y="10"
                      width="16"
                      height="11"
                      rx="2"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M8 10V7a4 4 0 1 1 8 0v3"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    <path
                      d="M12 14v3"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                  />

                  <button
                    type="button"
                    className="login-eye"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path
                          d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                        <path
                          d="M9.9 5.2A10.7 10.7 0 0 1 12 5c5.2 0 8.5 5 9 7-.2.7-1 2.2-2.5 3.6M6.2 6.2C4.2 7.6 3.2 9.7 3 12c.5 2 3.8 7 9 7 1.1 0 2.1-.2 3-.6"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path
                          d="M2.8 12s3.3-6.5 9.2-6.5 9.2 6.5 9.2 6.5-3.3 6.5-9.2 6.5S2.8 12 2.8 12Z"
                          stroke="currentColor"
                          strokeWidth="1.6"
                        />
                        <circle
                          cx="12"
                          cy="12"
                          r="2.7"
                          stroke="currentColor"
                          strokeWidth="1.6"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <label className="login-remember">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                />
                <span className="remember-custom" />
                <span>Keep me signed in</span>
              </label>

              {error && (
                <div className="login-error" role="alert">
                  <span>!</span>
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="login-submit"
                disabled={loading}
              >
                <span>
                  {loading ? "Signing in..." : "Continue to IMovies"}
                </span>

                {!loading && (
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M5 12h14m-6-6 6 6-6 6"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>
            </form>

            <div className="login-register">
              <span>New to IMovies?</span>
              <Link to="/register">
                Create an account <span>↗</span>
              </Link>
            </div>

            <div className="login-card-footer">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M4 7h16v10H4zM8 7V4h8v3M8 17v3m8-3v3"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>YOUR NEXT MOVIE NIGHT AWAITS</span>
            </div>
          </div>

        </div>
      </section>

      {notification && (
        <div className="login-toast" role="status">
          <div className="toast-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="m5 12 4.5 4.5L19 7"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="toast-message">
            <strong>Success</strong>
            <span>{notification}</span>
          </div>

          <button
            type="button"
            onClick={() => setNotification("")}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}
    </main>
  );
}