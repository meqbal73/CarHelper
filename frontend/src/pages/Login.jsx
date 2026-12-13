import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginUser } from "../api/api";
import { useApp } from "../context/AppContext";
import { firstError, validateEmail } from "../utils/validation";

export default function Login() {
  const { saveUser, text, notice } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  // ProtectedRoute stores the page the user tried to open; go back there after login.
  const redirectTo = location.state?.from || "/";

  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    const error = firstError(validateEmail(form.email), form.password ? "" : "errPassword");
    if (error) {
      setIsError(true);
      setMessage(text[error]);
      return;
    }

    setLoading(true);
    try {
      const user = await loginUser({ ...form, email: form.email.trim() });
      saveUser(user);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setIsError(true);
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Message shown when the user was redirected here by the route guard.
  const infoMessage = notice ? text[notice] : location.state?.from ? text.loginFirst : "";

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>{text.welcomeBack}</h1>
        <p>{text.loginSubtitle}</p>

        {infoMessage && !message && (
          <div className="auth-message" role="status">
            {infoMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <input
            type="email"
            placeholder={text.email}
            aria-label={text.email}
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />

          <input
            type="password"
            placeholder={text.password}
            aria-label={text.password}
            autoComplete="current-password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? text.loading : text.login}
          </button>
        </form>

        <div className="forgot-password-link">
          <Link to="/forgot-password">{text.forgotPassword}</Link>
        </div>

        {message && (
          <div className={`auth-message ${isError ? "error" : ""}`} role={isError ? "alert" : "status"}>
            {message}
          </div>
        )}

        <div className="auth-switch">
          <span>{text.noAccount}</span>
          <Link to="/signup">{text.signup}</Link>
        </div>
      </section>
    </main>
  );
}
