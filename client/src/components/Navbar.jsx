import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const NAV_ITEMS = [
  { to: "/", label: "Home", mobileLabel: "Home", end: true },
  { to: "/tracks", label: "Tracks", mobileLabel: "Tracks" },
  { to: "/schedule", label: "Schedule", mobileLabel: "Schedule" },
  { to: "/sponsors", label: "Sponsors", mobileLabel: "Sponsors" },
  { to: "/team", label: "Team", mobileLabel: "Team & People" },
  { to: "/rules", label: "Rules", mobileLabel: "Rules" },
  { to: "/contact", label: "Contact", mobileLabel: "Contact" },
];

export default function Navbar() {
  const { isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoErr, setLogoErr] = useState(false);

  const close = () => setMenuOpen(false);

  const renderCTA = (mobile = false) =>
    isAuthenticated ? (
      <Link
        className={`btn btn-primary ${mobile ? "" : "btn-sm btn-hide-sm"}`}
        to="/dashboard"
        style={mobile ? { justifyContent: "center", marginTop: 8 } : undefined}
        onClick={close}
      >
        {mobile ? "Open My Digital Pass ↗" : "My Pass ↗"}
      </Link>
    ) : (
      <Link
        className={`btn btn-primary ${mobile ? "" : "btn-sm btn-hide-sm"}`}
        to="/id-card"
        style={mobile ? { justifyContent: "center", marginTop: 8 } : undefined}
        onClick={close}
      >
        {mobile ? "Preview 3D Digital Pass ↗" : "Pass Preview ↗"}
      </Link>
    );

  return (
    <>
      <header className="site-header">
        <div className="nav-inner">
          <Link className="brand" to="/" aria-label="HackAstra 1.0 home" onClick={close}>
            <span className="brand-crest">
              {logoErr ? (
                <span style={{ fontFamily: '"Titan One",sans-serif', fontSize: "0.7rem", color: "var(--wine)", lineHeight: 1 }}>
                  HA
                </span>
              ) : (
                <img src="/assets/img/logo.jpg" alt="HackAstra 1.0 logo" onError={() => setLogoErr(true)} />
              )}
            </span>
            <span className="brand-text">
              HackAstra <i>1.0</i>
            </span>
          </Link>

          <nav aria-label="Primary navigation">
            <ul className="nav-links">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} end={item.end} className={({ isActive }) => (isActive ? "active" : "")}>
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav-actions">
            {renderCTA(false)}
            <button
              type="button"
              className="nav-toggle"
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-nav" onClick={(e) => e.target === e.currentTarget && close()}>
          <div className="mobile-nav-panel">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => (isActive ? "active" : "")}
                onClick={close}
              >
                <span>{item.mobileLabel || item.label}</span>
                <span>→</span>
              </NavLink>
            ))}
            <NavLink to="/id-card" onClick={close}>
              <span>3D ID Card Studio</span>
              <span>🪪</span>
            </NavLink>
            <NavLink to="/verify" onClick={close}>
              <span>Verify Pass</span>
              <span>✓</span>
            </NavLink>
            <NavLink to="/admin" onClick={close}>
              <span>Admin Portal</span>
              <span>🔒</span>
            </NavLink>
            {renderCTA(true)}
          </div>
        </div>
      )}
    </>
  );
}
