import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { resetPassword } from "../api/api";
import { useApp } from "../context/AppContext";
import { firstError, validateEmail, validatePassword, validateUsername } from "../utils/validation";

/**
 * Password reset. The backend only accepts it when the email AND the username
 * belong to the same account.
 */
export default function ForgotPasswordPage() {
  const { text } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", username: "", newPassword: "", confirmPassword: "" });
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  function update(name, value) {
    setForm({ ...form, [name]: value });
  }

  async function handleResetPassword(e) {
    e.preventDefault();

    const error = firstError(
      validateEmail(form.email),
      validateUsername(form.username),
      validatePassword(form.newPassword),
      form.newPassword === form.confirmPassword ? "" : "errPasswordMatch"
    );
    if (error) {
      setIsError(true);
      setMessage(text[error]);
      return;
    }

    setLoading(true);
    try {
      await resetPassword({
        email: form.email.trim(),
        username: form.username.trim(),
        newPassword: form.newPassword
      });
      setIsError(false);
      setMessage(text.resetSuccess);
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setIsError(true);
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>{text.resetPassword}</h1>
        <p>{text.resetSubtitle}</p>

        <form onSubmit={handleResetPassword} className="auth-form" noValidate>
          <input
            type="email"
            placeholder={text.email}
            aria-label={text.email}
            autoComplete="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            required
          />

          <input
            type="text"
            placeholder={text.username}
            aria-label={text.username}
            autoComplete="username"
            value={form.username}
            onChange={(e) => update("username", e.target.value)}
            required
          />

          <input
            type="password"
            placeholder={text.newPassword}
            aria-label={text.newPassword}
            autoComplete="new-password"
            value={form.newPassword}
            onChange={(e) => update("newPassword", e.target.value)}
            required
          />

          <input
            type="password"
            placeholder={text.confirmPassword}
            aria-label={text.confirmPassword}
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={(e) => update("confirmPassword", e.target.value)}
            required
          />

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? text.resetting : text.resetPassword}
          </button>
        </form>

        {message && (
          <div className={`auth-message ${isError ? "error" : ""}`} role={isError ? "alert" : "status"}>
            {message}
          </div>
        )}

        <div className="auth-switch">
          <span>{text.rememberPassword}</span>
          <Link to="/login">{text.backToLogin}</Link>
        </div>
      </section>
    </main>
  );
}
