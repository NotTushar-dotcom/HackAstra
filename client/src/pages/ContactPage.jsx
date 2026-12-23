import React, { useState } from "react";
import { useSite } from "../context/SiteContext.jsx";
import { api } from "../lib/api.js";
import PageHero from "../components/PageHero.jsx";
import MarqueeTapes from "../components/MarqueeTapes.jsx";

export default function ContactPage() {
  const { config, showToast } = useSite();
  const [form, setForm] = useState({ name: "", email: "", topic: "General Participant Question", message: "" });
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.submitContact(form);
      setForm({ name: "", email: "", topic: "General Participant Question", message: "" });
      showToast(res.message || "Message saved! Our team will reply soon.");
    } catch (err) {
      showToast(err.message || "Could not send message.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHero
        crumb="Contact"
        tag="Reach The Crew"
        title="Contact &"
        highlight="Contribute"
        description="Questions about registration, sponsorship, volunteering, mentoring, or travel to Mathura? Drop us a note."
      />
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="container">
          <div className="grid-3" style={{ marginBottom: 44 }}>
            <div className="paper-card dark">
              <div style={{ fontSize: "1.6rem", marginBottom: 8 }}>✉️</div>
              <h3 style={{ margin: "0 0 6px", color: "var(--goldl)" }}>General &amp; Support</h3>
              <p style={{ margin: 0, fontSize: "0.9rem" }}>
                <a href={`mailto:${config.event?.email}`} style={{ color: "var(--cream)" }}>{config.event?.email}</a>
              </p>
            </div>
            <div className="paper-card dark">
              <div style={{ fontSize: "1.6rem", marginBottom: 8 }}>📱</div>
              <h3 style={{ margin: "0 0 6px", color: "var(--goldl)" }}>Instagram Updates</h3>
              <p style={{ margin: 0, fontSize: "0.9rem" }}>
                <a href={config.socials?.instagram || "https://www.instagram.com/ellusion_glbgim/"} target="_blank" rel="noopener noreferrer" style={{ color: "var(--cream)" }}>
                  @ellusion_glbgim ↗
                </a>
              </p>
            </div>
            <div className="paper-card dark">
              <div style={{ fontSize: "1.6rem", marginBottom: 8 }}>📍</div>
              <h3 style={{ margin: "0 0 6px", color: "var(--goldl)" }}>Campus Venue</h3>
              <p style={{ margin: 0, fontSize: "0.9rem", color: "rgba(253,241,211,0.9)" }}>
                {config.event?.venueFull}
              </p>
            </div>
          </div>

          <div id="apply" style={{ maxWidth: 760, marginInline: "auto" }}>
            <div className="paper-card taped">
              <div style={{ textAlign: "center", marginBottom: 22 }}>
                <span className="ribbon-tag gold"><span>Send A Dispatch</span></span>
                <h2 className="font-display" style={{ margin: "6px 0 6px", color: "var(--wine)", fontSize: "1.7rem" }}>
                  Message Us / Apply to Contribute
                </h2>
              </div>

              <form className="form-grid" onSubmit={onSubmit}>
                <div className="field">
                  <label htmlFor="ct-name">Full Name *</label>
                  <input id="ct-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
                </div>
                <div className="field">
                  <label htmlFor="ct-email">Email Address *</label>
                  <input id="ct-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@email.com" />
                </div>
                <div className="field full">
                  <label htmlFor="ct-topic">Topic</label>
                  <select id="ct-topic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
                    <option>General Participant Question</option>
                    <option>Apply as a Volunteer</option>
                    <option>Apply as a Mentor / Judge</option>
                    <option>Community / College Outreach Partner</option>
                    <option>Sponsorship / Partnership</option>
                    <option>Press / Media</option>
                  </select>
                </div>
                <div className="field full">
                  <label htmlFor="ct-msg">Message *</label>
                  <textarea id="ct-msg" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Share your question, background, or how you'd like to contribute..." />
                </div>
                <div className="field full">
                  <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={busy}>
                    {busy ? "Sending..." : "Send Message →"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
      <MarqueeTapes />
    </>
  );
}
