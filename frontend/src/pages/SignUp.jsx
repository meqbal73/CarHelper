import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../api/api";
import { useApp } from "../context/AppContext";
import { firstError, validateEmail, validatePassword, validateUsername } from "../utils/validation";

export default function SignUp() {
  const { text } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: "", email: "", password: "", confirmPassword: "" });
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  function update(name, value) {
    setForm({ ...form, [name]: value });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    // Validate before calling the server.
    const error = firstError(
      validateUsername(form.username),
      validateEmail(form.email),
      validatePassword(form.password),
      form.password === form.confirmPassword ? "" : "errPasswordMatch"
    );
    if (error) {
      setIsError(true);
      setMessage(text[error]);
      return;
    }

    setLoading(true);
    try {
      await registerUser({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password
      });
      setIsError(false);
      setMessage(text.signupSuccess);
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
        <h1>{text.createAccount}</h1>
        <p>{text.joinToday}</p>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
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
            type="email"
            placeholder={text.email}
            aria-label={text.email}
            autoComplete="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            required
          />

          <input
            type="password"
            placeholder={text.password}
            aria-label={text.password}
            autoComplete="new-password"
            minLength={8}
            value={form.password}
            onChange={(e) => update("password", e.target.value)}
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
            {loading ? text.loading : text.signup}
          </button>
        </form>

        {message && (
          <div className={`auth-message ${isError ? "error" : ""}`} role={isError ? "alert" : "status"}>
            {message}
          </div>
        )}

        <div className="auth-switch">
          <span>{text.haveAccount}</span>
          <Link to="/login">{text.login}</Link>
        </div>
      </section>
    </main>
  );
}
