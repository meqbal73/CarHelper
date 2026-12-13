import React from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";

/** Shown for any URL that does not match a route. */
export default function NotFound() {
  const { text } = useApp();

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>404</h1>
        <p>{text.notFoundText}</p>
        <Link to="/" className="auth-submit link-button">
          {text.goHome}
        </Link>
      </section>
    </main>
  );
}
