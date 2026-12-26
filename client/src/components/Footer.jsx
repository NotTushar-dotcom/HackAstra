import React from "react";
import { Link } from "react-router-dom";
import { useSite } from "../context/SiteContext.jsx";

export default function Footer() {
  const { config, source } = useSite();
  const ev = config.event || {};
  const s = config.socials || {};

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <div className="footer-brand-row">
              <span className="brand-crest">
                <img src="/assets/img/logo.jpg" alt="HackAstra 1.0 emblem" onError={(e) => (e.currentTarget.style.display = "none")} />
              </span>
              <div>
                <div className="font-display" style={{ fontSize: "1.35rem", color: "var(--goldl)", lineHeight: 1.1 }}>
                  HackAstra 1.0
                </div>
                <div className="font-hindi" style={{ fontSize: "0.9rem", color: "var(--cream)" }}>
                  {ev.hindiTagline || "कुरुक्षेत्र ऑफ कोड"}
                </div>
              </div>
            </div>
            <p className="footer-desc">
              24-hour national-level independent hackathon organized by <strong>{ev.organizersShort}</strong> at {ev.venueFull}.
            </p>
            <div className="soc">
              {s.instagram && (
                <a href={s.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".7" /></svg>
                </a>
              )}
              {s.linkedin && (
                <a href={s.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                  <svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 11v5M8 8v.01M12 16v-5M12 13a2.5 2.5 0 0 1 5 0v3" /></svg>
                </a>
              )}
              {s.x && (
                <a href={s.x} target="_blank" rel="noopener noreferrer" aria-label="X">
                  <svg viewBox="0 0 24 24"><path d="M4 4l16 16M20 4L4 20" /></svg>
                </a>
              )}
              {s.youtube && (
                <a href={s.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                  <svg viewBox="0 0 24 24"><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="M10 9.5v5l4.5-2.5z" /></svg>
                </a>
              )}
              <a href={`mailto:${ev.email || "ellusion@glbajajgroup.org"}`} aria-label="Email">
                <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3.5 7l8.5 6 8.5-6" /></svg>
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Explore</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/tracks">Tracks &amp; Problem Statements</Link></li>
              <li><Link to="/schedule">24-Hour Schedule</Link></li>
              <li><Link to="/sponsors">Sponsors &amp; Partners</Link></li>
              <li><Link to="/team">Organizers, Team &amp; Volunteers</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Policies &amp; Portal</h4>
            <ul>
              <li><Link to="/id-card">3D Digital Pass Studio</Link></li>
              <li><Link to="/dashboard">Participant Pass Dashboard</Link></li>
              <li><Link to="/verify">Verify QR Pass</Link></li>
              <li><Link to="/rules">Official Rulebook</Link></li>
              <li><Link to="/code-of-conduct">Code of Conduct</Link></li>
              <li><Link to="/privacy">Privacy Policy</Link></li>
              <li><Link to="/contact">Contact &amp; Venue</Link></li>
              <li><Link to="/admin">Organizer Admin</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Reach Us</h4>
            <ul>
              <li>{ev.cityState}</li>
              <li>{ev.displayDate}</li>
              <li>{ev.duration}</li>
              <li><a href={`mailto:${ev.email}`}>{ev.email}</a></li>
              <li><span className="db-pill">API: {source === "mongodb" ? "MongoDB Live" : source}</span></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026–2027 <strong>HackAstra 1.0</strong> · {ev.organizersFull}</span>
          <span>Independent Student-Led Hackathon · Mathura, India</span>
        </div>
      </div>
    </footer>
  );
}
