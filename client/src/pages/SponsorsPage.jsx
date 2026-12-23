import React, { useState } from "react";
import { useSite } from "../context/SiteContext.jsx";
import { api } from "../lib/api.js";
import PageHero from "../components/PageHero.jsx";
import MarqueeTapes from "../components/MarqueeTapes.jsx";

export default function SponsorsPage() {
  const { config, sponsors, showToast } = useSite();
  const [form, setForm] = useState({ name: "", company: "", email: "", tier: "Platinum", message: "" });
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.submitSponsorInquiry(form);
      setForm({ name: "", company: "", email: "", tier: "Platinum", message: "" });
      showToast(res.message || "Sponsor inquiry saved!");
    } catch (err) {
      showToast(err.message || "Could not submit inquiry.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHero
        crumb="Sponsors"
        tag="Partner With Us"
        tagVariant="gold"
        title="Sponsors &"
        highlight="Partners"
        description="Connect with national-level student developers, designers, and engineers at HackAstra 1.0 — GL Bajaj Group of Institutions, Mathura."
      >
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12, marginTop: 24 }}>
          <a className="btn btn-primary" href="#inquire">Submit Sponsor Inquiry ↗</a>
          <a className="btn btn-cream" href={config.event?.prospectusUrl || "/assets/prospectus.pdf"} target="_blank" rel="noopener noreferrer">
            Download Prospectus PDF
          </a>
        </div>
      </PageHero>

      <section className="section" style={{ paddingTop: 42 }}>
        <div className="container">
          <div className="grid-4">
            {(config.sponsorTiers || []).map((t, i) => (
              <div
                key={t.name}
                className="paper-card"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  background: i === 0 ? "linear-gradient(160deg, var(--goldl), var(--gold))" : undefined,
                  color: i === 0 ? "var(--obsidian)" : undefined,
                }}
              >
                <div>
                  <span className={`badge ${i === 0 ? "badge-obsidian" : "badge-gold"}`}>{t.badge}</span>
                  <h3 className="font-display" style={{ margin: "12px 0 4px", fontSize: "1.32rem" }}>{t.name}</h3>
                  <div style={{ fontWeight: 700, fontSize: "0.9rem", opacity: 0.8 }}>{t.price}</div>
                </div>
                <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8, flex: 1, fontSize: "0.88rem" }}>
                  {t.perks.map((p) => (
                    <li key={p} style={{ display: "flex", gap: 8 }}>
                      <span>✦</span><span>{p}</span>
                    </li>
                  ))}
                </ul>
                <a className={`btn ${i === 0 ? "btn-blue" : "btn-primary"} btn-sm`} href="#inquire">Request Deck →</a>
              </div>
            ))}
          </div>

          {sponsors.length > 0 && (
            <div style={{ marginTop: 56 }}>
              <div className="section-head"><h2 className="section-title">Confirmed <span className="light">Partners</span></h2></div>
              <div className="grid-4">
                {sponsors.map((s) => (
                  <a
                    key={s._id || s.name}
                    className="paper-card"
                    href={s.url || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ textAlign: "center", textDecoration: "none", display: "grid", placeItems: "center", gap: 8, minHeight: 112 }}
                  >
                    {s.logo ? <img src={s.logo} alt={s.name} style={{ maxHeight: 54 }} /> : <strong>{s.name}</strong>}
                    <span className="badge badge-gold">{s.tier}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          <div id="inquire" style={{ marginTop: 64, maxWidth: 760, marginInline: "auto" }}>
            <div className="paper-card taped">
              <div style={{ textAlign: "center", marginBottom: 22 }}>
                <span className="ribbon-tag"><span>Let's Build Together</span></span>
                <h2 className="font-display" style={{ margin: "4px 0 6px", color: "var(--wine)", fontSize: "1.8rem" }}>
                  Sponsor Inquiry Form
                </h2>
                <p style={{ margin: 0, fontSize: "0.92rem" }}>
                  Or write directly to <a href={`mailto:${config.event?.email}`} style={{ color: "var(--blue)", fontWeight: 700 }}>{config.event?.email}</a>
                </p>
              </div>

              <form className="form-grid" onSubmit={onSubmit}>
                <div className="field">
                  <label htmlFor="sp-name">Your Name *</label>
                  <input id="sp-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" />
                </div>
                <div className="field">
                  <label htmlFor="sp-company">Company / Organization *</label>
                  <input id="sp-company" required value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Organization name" />
                </div>
                <div className="field">
                  <label htmlFor="sp-email">Work Email *</label>
                  <input id="sp-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@company.com" />
                </div>
                <div className="field">
                  <label htmlFor="sp-tier">Interested Tier</label>
                  <select id="sp-tier" value={form.tier} onChange={(e) => setForm({ ...form, tier: e.target.value })}>
                    <option>Title Partner</option>
                    <option>Platinum</option>
                    <option>Gold</option>
                    <option>Silver / Community</option>
                    <option>In-Kind / Cloud Credits / Swag</option>
                    <option>Custom Partnership</option>
                  </select>
                </div>
                <div className="field full">
                  <label htmlFor="sp-msg">Message / Goals</label>
                  <textarea id="sp-msg" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us about your bounty, workshop, or hiring goals..." />
                </div>
                <div className="field full">
                  <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={busy}>
                    {busy ? "Sending..." : "Send Partnership Inquiry →"}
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
