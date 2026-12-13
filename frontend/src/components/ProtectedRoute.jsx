import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext";

/**
 * Navigation guard for pages that need a logged-in user.
 * Guests are redirected to /login, and the page they wanted is remembered
 * in location.state so Login can send them back after signing in.
 */
export function ProtectedRoute() {
  const { user } = useApp();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}

/** The opposite guard: logged-in users don't need the login / signup pages. */
export function GuestRoute() {
  const { user } = useApp();

  if (user) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
