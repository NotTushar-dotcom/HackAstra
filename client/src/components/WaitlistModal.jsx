import React, { useEffect, useState } from "react";
import { api } from "../lib/api.js";
import { useSite } from "../context/SiteContext.jsx";

export default function WaitlistModal() {
  const { waitlistOpen, closeWaitlist, showToast } = useSite();
  const [form, setForm] = useState({ name: "", email: "", college: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!waitlistOpen) return;
    const onKey = (e) => e.key === "Escape" && closeWaitlist();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [waitlistOpen, closeWaitlist]);

  if (!waitlistOpen) return null;

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.joinWaitlist(form);
      setForm({ name: "", email: "", college: "" });
      closeWaitlist();
      showToast(res.message || "Saved to MongoDB! You're on the launch alert list.");
    } catch (err) {
      showToast(err.message || "Could not submit right now.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wl-heading"
      onClick={(e) => e.target === e.currentTarget && closeWaitlist()}
    >
      <div className="modal-box">
        <button type="button" className="modal-close" aria-label="Close modal" onClick={closeWaitlist}>
          ✕
        </button>
        <div className="ribbon-tag" style={{ marginBottom: 10 }}><span>Registration Alert</span></div>
        <h2 id="wl-heading" className="font-display" style={{ margin: "0 0 8px", color: "var(--wine)", fontSize: "1.7rem", textTransform: "uppercase" }}>
          Get Notified First
        </h2>
        <p style={{ margin: "0 0 18px", fontSize: "0.92rem", color: "rgba(90,15,22,0.88)" }}>
          Saved straight to our MongoDB database — we'll notify you the moment registrations &amp; problem statements go live.
        </p>

        <form className="form-grid" onSubmit={onSubmit}>
          <div className="field full">
            <label htmlFor="wl-name">Full Name *</label>
            <input
              id="wl-name"
              required
              placeholder="e.g. Aarav Sharma"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="field full">
            <label htmlFor="wl-email">Email Address *</label>
            <input
              id="wl-email"
              type="email"
              required
              placeholder="you@college.edu"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="field full">
            <label htmlFor="wl-college">College / Organization</label>
            <input
              id="wl-college"
              placeholder="e.g. GL Bajaj Group of Institutions"
              value={form.college}
              onChange={(e) => setForm({ ...form, college: e.target.value })}
            />
          </div>
          <div className="field full">
            <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={busy}>
              {busy ? "Saving..." : "Notify Me When Live →"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
