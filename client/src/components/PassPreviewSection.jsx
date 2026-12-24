import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useSite } from "../context/SiteContext.jsx";

const STATES = [
  { id: "pending", label: "Not Registered" },
  { id: "registered", label: "Registered" },
  { id: "team", label: "Team Joined" },
];

export default function PassPreviewSection() {
  const { config, openWaitlist } = useSite();
  const sectionRef = useRef(null);
  const ticketRef = useRef(null);
  const rafRef = useRef(0);
  const rectRef = useRef(null);
  const [previewState, setPreviewState] = useState("team");
  const [previewName, setPreviewName] = useState("");
  const [previewTeam, setPreviewTeam] = useState("");
  const [qrUrl, setQrUrl] = useState("");
  const [shouldLoadQr, setShouldLoadQr] = useState(false);
  const [logoErr, setLogoErr] = useState(false);

  const ev = config.event || {};
  const previewTarget =
    typeof window !== "undefined" ? `${window.location.origin}/#pass-preview` : "https://hackastra.xyz/";

  /* Lazy-load qrcode chunk only when the preview nears the viewport */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShouldLoadQr(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadQr(true);
          observer.disconnect();
        }
      },
      { rootMargin: "250px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!shouldLoadQr) return;
    let active = true;
    import("qrcode")
      .then((mod) =>
        (mod.default || mod).toDataURL(previewTarget, {
          width: 280,
          margin: 2,
          color: { dark: "#180c07", light: "#ffffff" },
          errorCorrectionLevel: "M",
        })
      )
      .then((url) => active && setQrUrl(url))
      .catch(() => active && setQrUrl(""));
    return () => {
      active = false;
    };
  }, [shouldLoadQr, previewTarget]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const canTilt = () =>
    typeof window !== "undefined" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const handleEnter = () => {
    if (!canTilt() || !ticketRef.current) return;
    rectRef.current = ticketRef.current.getBoundingClientRect();
  };

  const handleMove = (e) => {
    if (!canTilt() || !ticketRef.current) return;
    const x = e.clientX;
    const y = e.clientY;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const el = ticketRef.current;
      if (!el) return;
      const rect = rectRef.current || el.getBoundingClientRect();
      const px = Math.min(1, Math.max(0, (x - rect.left) / rect.width));
      const py = Math.min(1, Math.max(0, (y - rect.top) / rect.height));
      el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      el.style.setProperty("--rx", `${((0.5 - py) * 7).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${((px - 0.5) * 9).toFixed(2)}deg`);
    });
  };

  const handleLeave = () => {
    cancelAnimationFrame(rafRef.current);
    rectRef.current = null;
    const el = ticketRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  const displayName = previewName.trim() || "Your Name Here";
  const displayTeam = previewTeam.trim() || "Your Team Name";
  const statusLabel =
    previewState === "team"
      ? "Team Joined"
      : previewState === "registered"
      ? "Registered"
      : "Not Registered";

  return (
    <section id="pass-preview" ref={sectionRef} className="section section-alt">
      <div className="container">
        <div className="section-head">
          <span className="ribbon-tag gold">
            <span>Sneak Peek · Sample Pass</span>
          </span>
          <h2 className="section-title">
            <span className="light">Preview Your</span> Digital Pass
          </h2>
          <p className="section-sub">
            Get a sneak peek of what your official <strong>HackAstra 1.0</strong> participant ID card will look like when passes go live. Hover to tilt, switch states, or type your name below — no account needed.
          </p>
        </div>

        {/* Interactive Sneak Peek Controls (client-side only) */}
        <div className="pass-preview-controls">
          <div className="pill-group" role="group" aria-label="Preview pass states" style={{ justifyContent: "center" }}>
            {STATES.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={previewState === s.id}
                className={`pill ${previewState === s.id ? "active" : ""}`}
                onClick={() => setPreviewState(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="pass-preview-inputs">
            <input
              type="text"
              className="search-input"
              maxLength={36}
              aria-label="Preview your name on the sample ID card"
              placeholder="Type your name to preview..."
              value={previewName}
              onChange={(e) => setPreviewName(e.target.value)}
            />
            {previewState === "team" && (
              <input
                type="text"
                className="search-input"
                maxLength={28}
                aria-label="Preview your team name on the sample ID card"
                placeholder="Type your team name..."
                value={previewTeam}
                onChange={(e) => setPreviewTeam(e.target.value)}
              />
            )}
          </div>
          <p className="pass-preview-note">
            Live visual preview only — nothing is saved, issued, or submitted.
          </p>
        </div>

        {/* Interactive Digital Pass Preview Ticket */}
        <div className="pass-stage">
          <div
            ref={ticketRef}
            className={`pass-ticket state-${previewState} pass-ticket-preview`}
            onPointerEnter={handleEnter}
            onPointerMove={handleMove}
            onPointerLeave={handleLeave}
          >
            {/* LEFT — Main Ticket Body */}
            <div className="pass-main">
              <div className="pass-main-inner-frame" aria-hidden="true" />

              <div className="pass-header">
                <div className="pass-brand">
                  <div className="pass-logo-ring">
                    {logoErr ? (
                      <span className="font-display" style={{ fontSize: "0.95rem", color: "var(--wine)" }}>
                        HA
                      </span>
                    ) : (
                      <img
                        src="/assets/img/logo.jpg"
                        alt="HackAstra 1.0"
                        onError={() => setLogoErr(true)}
                      />
                    )}
                  </div>
                  <div>
                    <div className="pass-brand-title">HACKASTRA 1.0</div>
                    <div className="pass-brand-sub">Kurukshetra of Code · Official Event Pass</div>
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                  <span className="pass-sample-pill">Sample Preview</span>
                  <span className={`pass-status ${previewState}`}>
                    <span className="dot" aria-hidden="true" />
                    {statusLabel}
                  </span>
                </div>
              </div>

              <div className="pass-identity">
                <div className="pass-kicker">
                  {previewState === "pending"
                    ? "Future Builder"
                    : previewState === "team"
                    ? "Participant · Team Member"
                    : "Official Participant"}
                </div>
                <h3 className="pass-name">{displayName}</h3>
                <p className="pass-subline">Your College · Branch · Year of Study</p>
              </div>

              {previewState === "pending" ? (
                <div className="pass-meta-grid" style={{ gridTemplateColumns: "1fr" }}>
                  <div>
                    <div className="pass-field-label">Before Registration</div>
                    <p style={{ margin: "6px 0 0", fontSize: "0.92rem", color: "rgba(253,241,211,0.9)" }}>
                      Once registrations open, completing your details activates your unique Participant ID, scannable QR gate pass, PNG download, and team creation right here.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="pass-meta-grid">
                  <div>
                    <div className="pass-field-label">Participant ID</div>
                    <div className="pass-field-value mono">HA1-27-XXXXXX</div>
                  </div>

                  <div>
                    <div className="pass-field-label">Registered On</div>
                    <div className="pass-field-value">DD MMM YYYY</div>
                  </div>

                  <div>
                    <div className="pass-field-label">Track</div>
                    <div className="pass-field-value">Selected Track</div>
                  </div>

                  {previewState === "team" ? (
                    <>
                      <div>
                        <div className="pass-field-label">Team Name</div>
                        <div className="pass-field-value" style={{ color: "var(--goldl)" }}>
                          {displayTeam}
                        </div>
                      </div>
                      <div>
                        <div className="pass-field-label">Team ID</div>
                        <div className="pass-field-value mono">HAT-XXXX</div>
                      </div>
                      <div>
                        <div className="pass-field-label">Team Leader</div>
                        <div className="pass-field-value">Team Leader</div>
                      </div>
                    </>
                  ) : (
                    <div style={{ gridColumn: "1 / -1" }}>
                      <div className="pass-field-label">Team Status</div>
                      <div className="pass-field-value">
                        Solo pass active — you'll be able to Create or Join a squad (2–4 members).
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="pass-footline">
                <span>
                  {ev.displayDate || "26–27 Feb 2027"} · {ev.venueName || "GL Bajaj Group of Institutions"}, Mathura
                </span>
                <span>{ev.organizersShort || "ELLUSION × IEEE SB STB15661"}</span>
              </div>
            </div>

            {/* RIGHT — Perforated Ticket Stub */}
            <div className="pass-stub">
              <span className="pass-preview-ribbon-wrap" aria-hidden="true">
                <span className="pass-preview-ribbon">PREVIEW</span>
              </span>
              <div className="pass-stub-label">
                {previewState === "pending" ? "PASS LOCKED" : "SCAN TO VERIFY"}
              </div>
              <div className="pass-stub-sub">
                {previewState === "pending" ? "Opens With Registration" : "Sample QR · Preview Only"}
              </div>

              {previewState === "pending" ? (
                <div className="pass-qr-box pass-qr-locked">
                  Your unique QR verification code appears here once registered.
                </div>
              ) : (
                <div className="pass-qr-box pass-qr-sample">
                  {qrUrl ? (
                    <img src={qrUrl} alt="Sample preview QR code" />
                  ) : (
                    <span style={{ fontSize: "0.78rem", color: "var(--wine)" }}>Preview QR…</span>
                  )}
                </div>
              )}

              <div className="pass-stub-code">
                {previewState === "pending" ? "ID: PENDING" : "HA1-27-XXXXXX"}
              </div>

              <div className="pass-stub-date">{ev.displayDate || "26–27 FEB 2027"}</div>
            </div>
          </div>

          <div className="pass-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={openWaitlist}>
              Notify Me When Passes Open →
            </button>
            <Link to="/tracks" className="btn btn-outline btn-sm">
              Explore Tracks →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
