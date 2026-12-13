import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Car, Sun, Moon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useApp } from "../context/AppContext";

/** Top bar: logo, links that depend on login state, language and theme toggles. */
export default function Navbar() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, logout, toggleTheme, theme, language, toggleLanguage, text } = useApp();

  function handleLogout() {
    logout();
    navigate("/");
  }

  // Marks the link of the current page for screen readers.
  const current = (path) => (pathname === path ? "page" : undefined);

  return (
    <header className="navbar">
      <button className="brand" onClick={() => navigate("/")} aria-label={t("appName")}>
        <Car size={32} aria-hidden="true" />
        <span>{t("appName")}</span>
      </button>

      <nav aria-label={text.mainNav}>
        <button onClick={() => navigate("/")} aria-current={current("/")}>
          {t("home")}
        </button>

        {user ? (
          <>
            <button onClick={() => navigate("/profile")} aria-current={current("/profile")}>
              {t("profile")}
            </button>

            <button onClick={handleLogout}>{t("logout")}</button>
          </>
        ) : (
          <>
            <button onClick={() => navigate("/login")} aria-current={current("/login")}>
              {t("login")}
            </button>

            <button
              className="signup-button"
              onClick={() => navigate("/signup")}
              aria-current={current("/signup")}
            >
              {t("signup")}
            </button>
          </>
        )}

        <button className="circle-button" onClick={toggleLanguage} aria-label={text.toggleLanguage}>
          {language === "en" ? "AR" : "EN"}
        </button>

        <button className="circle-button" onClick={toggleTheme} aria-label={text.toggleTheme}>
          {theme === "dark" ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
        </button>
      </nav>
    </header>
  );
}
