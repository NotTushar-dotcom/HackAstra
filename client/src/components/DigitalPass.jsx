import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import QRCode from "qrcode";
import { useSite } from "../context/SiteContext.jsx";
import { downloadPassPng, renderPassToBlob } from "../lib/exportPassPng.js";

export default function DigitalPass({
  user,
  team,
  onRegisterClick,
  onCreateTeamClick,
  onJoinTeamClick,
  onLeaveTeam,
}) {
  const { config, showToast } = useSite();
  const ticketRef = useRef(null);
  const rafRef = useRef(0);
  const rectRef = useRef(null);
  const [qrUrl, setQrUrl] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [logoErr, setLogoErr] = useState(false);
  const ev = config.event || {};

  /* Three exact dynamic states */
  const state = !user.registered ? "pending" : team ? "team" : "registered";

  const verifyPath = user.verificationCode ? `/verify/${user.verificationCode}` : "";
  const verifyFullUrl = verifyPath ? `${window.location.origin}${verifyPath}` : "";

  /* Generate crisp real QR code pointing to public verification route */
  useEffect(() => {
    if (!verifyFullUrl) {
      setQrUrl("");
      return;
    }
    let active = true;
    QRCode.toDataURL(verifyFullUrl, {
      width: 320,
      margin: 2,
      color: { dark: "#180c07", light: "#ffffff" },
      errorCorrectionLevel: "H",
    })
      .then((url) => active && setQrUrl(url))
      .catch(() => active && setQrUrl(""));
    return () => {
      active = false;
    };
  }, [verifyFullUrl]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const canTilt = () =>
    typeof window !== "undefined" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const handleEnter = () => {
    if (!canTilt() || !ticketRef.current) return;
    rectRef.current = ticketRef.current.getBoundingClientRect();
  };

  /* Interactive 3D tilt + holographic foil sheen (rAF-throttled, desktop only) */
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

  const copyText = async (value, label) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      showToast(`${label} copied: ${value}`);
    } catch {
      showToast(`Copy manually: ${value}`);
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadPassPng({ user, team, verifyUrl: verifyFullUrl, event: ev });
      showToast("High-res PNG pass downloaded! Share it with pride.");
    } catch (err) {
      showToast(err.message || "Could not export PNG pass.");
    } finally {
      setDownloading(false);
    }
  };

  const handleShare = async () => {
    const shareText = team
      ? `I'm officially registered for HackAstra 1.0 (Kurukshetra of Code) with Team ${team.name}! Verify my pass:`
      : `I'm officially registered for HackAstra 1.0 (Kurukshetra of Code) at GL Bajaj, Mathura! Verify my pass:`;

    if (navigator.share) {
      try {
        const blob = await renderPassToBlob({ user, team, verifyUrl: verifyFullUrl, event: ev });
        const file = blob ? new File([blob], `HackAstra-Pass-${user.participantId}.png`, { type: "image/png" }) : null;
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title: "HackAstra 1.0 Participant Pass", text: shareText, url: verifyFullUrl, files: [file] });
          return;
        }
        await navigator.share({ title: "HackAstra 1.0 Participant Pass", text: shareText, url: verifyFullUrl });
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }
    await copyText(verifyFullUrl, "Shareable verification link");
  };

  const regDate = user.registeredAt
    ? new Date(user.registeredAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    : "—";

  const statusLabel = state === "team" ? "Team Joined" : state === "registered" ? "Registered" : "Not Registered";
  const profileSub = [user.college, user.branch, user.yearOfStudy].filter(Boolean).join(" · ") || user.email;

  return (
    <div className="pass-stage">
      <div
        ref={ticketRef}
        className={`pass-ticket state-${state}`}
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
                  <span className="font-display" style={{ fontSize: "0.95rem", color: "var(--wine)" }}>HA</span>
                ) : (
                  <img src="/assets/img/logo.jpg" alt="HackAstra 1.0" onError={() => setLogoErr(true)} />
                )}
              </div>
              <div>
                <div className="pass-brand-title">HACKASTRA 1.0</div>
                <div className="pass-brand-sub">Kurukshetra of Code · Official Event Pass</div>
              </div>
            </div>

            <span className={`pass-status ${state}`}>
              <span className="dot" aria-hidden="true" />
              {statusLabel}
            </span>
          </div>

          <div className="pass-identity">
            <div className="pass-kicker">
              {state === "pending" ? "Future Builder" : team?.isLeader ? "Participant · Team Leader" : "Official Participant"}
            </div>
            <h2 className="pass-name">{user.name}</h2>
            <p className="pass-subline">{profileSub}</p>
          </div>

          {state === "pending" ? (
            <div className="pass-meta-grid" style={{ gridTemplateColumns: "1fr" }}>
              <div>
                <div className="pass-field-label">Claim Your Official Pass</div>
                <p style={{ margin: "6px 0 14px", fontSize: "0.92rem", color: "rgba(253,241,211,0.9)" }}>
                  Complete your HackAstra 1.0 registration to unlock your unique Participant ID, scannable QR gate pass, PNG download, and team creation.
                </p>
                <button type="button" className="btn btn-primary" onClick={onRegisterClick}>
                  Register Now <span className="btn-arrow" aria-hidden="true">↗</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="pass-meta-grid">
              <div>
                <div className="pass-field-label">Participant ID</div>
                <div className="pass-field-value mono">
                  <button
                    type="button"
                    className="pass-id-copy"
                    title="Click to copy Participant ID"
                    onClick={() => copyText(user.participantId, "Participant ID")}
                  >
                    {user.participantId} <span aria-hidden="true">⧉</span>
                  </button>
                </div>
              </div>

              <div>
                <div className="pass-field-label">Registered On</div>
                <div className="pass-field-value">{regDate}</div>
              </div>

              <div>
                <div className="pass-field-label">Track</div>
                <div className="pass-field-value">{team?.track || user.trackInterest || "Open Innovation"}</div>
              </div>

              {team ? (
                <>
                  <div>
                    <div className="pass-field-label">Team Name</div>
                    <div className="pass-field-value" style={{ color: "var(--goldl)" }}>{team.name}</div>
                  </div>
                  <div>
                    <div className="pass-field-label">Team ID</div>
                    <div className="pass-field-value mono">{team.teamId}</div>
                  </div>
                  <div>
                    <div className="pass-field-label">Team Leader</div>
                    <div className="pass-field-value">
                      {team.leader?.name || "—"} {team.isLeader && <span className="badge badge-gold" style={{ marginLeft: 4 }}>You</span>}
                    </div>
                  </div>
                </>
              ) : (
                <div style={{ gridColumn: "1 / -1", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                  <div>
                    <div className="pass-field-label">Team Status</div>
                    <div className="pass-field-value">Not in a team yet — form a squad of 2–4!</div>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button type="button" className="btn btn-primary btn-sm" onClick={onCreateTeamClick}>
                      + Create Team
                    </button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={onJoinTeamClick}>
                      Join Team
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="pass-footline">
            <span>{ev.displayDate || "26–27 Feb 2027"} · {ev.venueName || "GL Bajaj Group of Institutions"}, Mathura</span>
            <span>{ev.organizersShort || "ELLUSION × IEEE SB STB15661"}</span>
          </div>
        </div>

        {/* RIGHT — Perforated Ticket Stub with Real QR Code */}
        <div className="pass-stub">
          <div className="pass-stub-label">{state === "pending" ? "PASS LOCKED" : "SCAN TO VERIFY"}</div>
          <div className="pass-stub-sub">{state === "pending" ? "Register To Activate" : "Check-In Gate Pass"}</div>

          {state === "pending" ? (
            <div className="pass-qr-box pass-qr-locked">
              Complete registration to generate your unique QR verification code.
            </div>
          ) : (
            <div className="pass-qr-box">
              {qrUrl ? (
                <img src={qrUrl} alt={`QR verification code for ${user.participantId}`} />
              ) : (
                <span style={{ fontSize: "0.78rem", color: "var(--wine)" }}>Generating QR…</span>
              )}
            </div>
          )}

          <div className="pass-stub-code">
            {state === "pending" ? "ID: PENDING" : user.participantId}
          </div>

          {state !== "pending" && (
            <Link to={verifyPath} className="btn btn-blue btn-sm" style={{ width: "100%" }}>
              Verify QR Pass →
            </Link>
          )}

          <div className="pass-stub-date">{ev.displayDate || "26–27 FEB 2027"}</div>
        </div>
      </div>

      {/* Action Buttons Beneath Ticket */}
      {state !== "pending" && (
        <div className="pass-actions">
          <button type="button" className="btn btn-primary btn-sm" onClick={handleDownload} disabled={downloading}>
            {downloading ? "Exporting PNG…" : "Download PNG Pass"}
          </button>
          <button type="button" className="btn btn-cream btn-sm" onClick={handleShare}>
            Share Pass ↗
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => copyText(user.participantId, "Participant ID")}>
            Copy Participant ID
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setDetailsOpen(true)}>
            View Registration Details
          </button>
          <Link to={verifyPath} className="btn btn-blue btn-sm">
            QR Verification
          </Link>
        </div>
      )}

      {/* Registration & Team Details Modal */}
      {detailsOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.target === e.currentTarget && setDetailsOpen(false)}
        >
          <div className="modal-box" style={{ maxWidth: 560 }}>
            <button type="button" className="modal-close" aria-label="Close" onClick={() => setDetailsOpen(false)}>
              ✕
            </button>
            <div className="ribbon-tag gold" style={{ marginBottom: 10 }}><span>Official Record</span></div>
            <h2 className="font-display" style={{ margin: "0 0 14px", color: "var(--wine)", fontSize: "1.55rem" }}>
              Registration Details
            </h2>

            <div style={{ display: "grid", gap: 10, fontSize: "0.9rem" }}>
              <div><strong>Name:</strong> {user.name}</div>
              <div><strong>Email:</strong> {user.email}</div>
              <div><strong>Participant ID:</strong> <code>{user.participantId}</code></div>
              <div><strong>Verification Code:</strong> <code>{user.verificationCode}</code></div>
              <div><strong>Registered On:</strong> {user.registeredAt ? new Date(user.registeredAt).toLocaleString("en-GB") : "—"}</div>
              <div><strong>College:</strong> {user.college}</div>
              <div><strong>Branch / Year:</strong> {user.branch} · {user.yearOfStudy}</div>
              <div><strong>Phone:</strong> {user.phone}</div>
              <div><strong>Track Interest:</strong> {team?.track || user.trackInterest}</div>

              {team && (
                <div style={{ marginTop: 10, padding: 14, borderRadius: 12, background: "var(--parchment)", border: "2px solid var(--obsidian)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <strong>Team: {team.name} ({team.teamId})</strong>
                    <button type="button" className="badge badge-gold" style={{ cursor: "pointer" }} onClick={() => copyText(team.inviteCode, "Invite code")}>
                      Invite: {team.inviteCode} ⧉
                    </button>
                  </div>
                  <div style={{ fontSize: "0.84rem", marginTop: 6 }}>
                    <strong>Leader:</strong> {team.leader?.name} · <strong>Members:</strong> {team.members.length}/{team.maxMembers}
                  </div>
                  <ul style={{ margin: "8px 0 10px", paddingLeft: 18, fontSize: "0.84rem" }}>
                    {team.members.map((m) => (
                      <li key={m.id}>
                        {m.name} ({m.participantId}){m.isLeader ? " — Leader" : ""}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={async () => {
                      await onLeaveTeam();
                      setDetailsOpen(false);
                    }}
                  >
                    Leave Team
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
