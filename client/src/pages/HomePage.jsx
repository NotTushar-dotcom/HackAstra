import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSite } from "../context/SiteContext.jsx";
import FlipClock from "../components/FlipClock.jsx";
import SunburstEmblem from "../components/SunburstEmblem.jsx";
import MarqueeTapes from "../components/MarqueeTapes.jsx";
import PaperWaves from "../components/PaperWaves.jsx";
import PassPreviewSection from "../components/PassPreviewSection.jsx";

export default function HomePage() {
  const { config, tracks, sponsors, people, faqs, openWaitlist, showToast } = useSite();
  const [faqCat, setFaqCat] = useState("All");
  const ev = config.event || {};

  const registrationPlatforms = useMemo(() => {
    if (Array.isArray(ev.registrationPlatforms) && ev.registrationPlatforms.length > 0) {
      return ev.registrationPlatforms.slice(0, 2);
    }
    return [
      {
        id: "participate",
        step: "01",
        name: "Register to Participate",
        badge: "",
        url: ev.registrationUrl || "https://unstop.com/p/hackastra10-ellusion-the-technical-society-1870235",
        variant: "gold",
      },
      {
        id: "goodies",
        step: "02",
        name: "Unlock Your Goodies",
        badge: "Mandatory",
        url: "https://www.growth-loop.in/?page=events&ev=7d47718e-df97-49ad-8047-ccc7aee54cfa&ref=secretory-a70e2b",
        variant: "cream",
      },
    ];
  }, [ev.registrationPlatforms, ev.registrationUrl]);

  const anyRegLive = registrationPlatforms.some((p) => Boolean(p.url));

  const faqCats = useMemo(() => ["All", ...new Set(faqs.map((f) => f.cat))], [faqs]);
  const visibleFaqs = useMemo(
    () => (faqCat === "All" ? faqs : faqs.filter((f) => f.cat === faqCat)),
    [faqs, faqCat]
  );

  const formattedDate = useMemo(() => {
    try {
      const dt = new Date(ev.startISO);
      const parts = new Intl.DateTimeFormat("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      })
        .formatToParts(dt)
        .reduce((o, p) => ((o[p.type] = p.value), o), {});
      return `${parts.weekday}, ${parts.day} ${parts.month} ${parts.year}`;
    } catch {
      return "Fri, 26 Feb 2027";
    }
  }, [ev.startISO]);

  return (
    <>
      {/* ==================== HERO ==================== */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="ribbon-tag">
              <span>{ev.hindiTagline || "कुरुक्षेत्र ऑफ कोड"} · {ev.hindiMotto || "विचार से हकीकत तक"}</span>
            </span>

            <h1 className="hero-title">
              <span className="line1">Hack</span>
              <span className="line2">
                Astra <span className="ver">1.0</span>
              </span>
            </h1>

            <p className="hero-sub">
              An independent <b>24-hour national hackathon</b> where India's sharpest builders converge in Mathura to build, innovate, and ship real-world impact.
            </p>

            <FlipClock targetISO={ev.startISO} />

            <p className="hero-meta">
              <span>Starts {formattedDate}</span>
              <em>·</em>
              <span>{ev.venueName || "GL Bajaj Group of Institutions"}, Mathura</span>
            </p>

            <div className="hero-reg-flow" aria-label="Mandatory registration steps">
              <div className="hero-reg-steps">
                {registrationPlatforms.map((platform, idx) => {
                  const hasUrl = Boolean(platform.url);
                  const stepLabel = platform.step || `0${idx + 1}`;
                  const inner = (
                    <>
                      {platform.badge && (
                        <span className="hero-step-sticker">{platform.badge}</span>
                      )}
                      <span className="hero-step-num" aria-hidden="true">{stepLabel}</span>
                      <span className="hero-step-text">{platform.name}</span>
                      <span className="hero-step-arrow" aria-hidden="true">↗</span>
                    </>
                  );

                  return (
                    <React.Fragment key={platform.id || platform.name}>
                      {idx > 0 && (
                        <span className="hero-step-connector" aria-hidden="true">→</span>
                      )}
                      {hasUrl ? (
                        <a
                          className={`hero-step-pill ${platform.variant === "cream" ? "cream" : "gold"}`}
                          href={platform.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {inner}
                        </a>
                      ) : (
                        <button
                          type="button"
                          className={`hero-step-pill ${platform.variant === "cream" ? "cream" : "gold"}`}
                          onClick={() => {
                            showToast(`"${platform.name}" link will be live soon — join alerts below!`);
                            openWaitlist();
                          }}
                        >
                          {inner}
                        </button>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
              <p className="hero-reg-note">
                <span className={`hero-reg-dot ${anyRegLive ? "live" : ""}`} aria-hidden="true" />
                {anyRegLive
                  ? "Complete both steps to confirm your seat & swag kit."
                  : "Complete both steps when links go live · Both required."}
              </p>
            </div>

            <div className="hero-secondary-links">
              <Link className="hero-text-link" to="/tracks">Explore Tracks <span aria-hidden="true">→</span></Link>
              <span className="hero-link-sep" aria-hidden="true">·</span>
              <Link className="hero-text-link" to="/sponsors#inquire">Become a Sponsor <span aria-hidden="true">↗</span></Link>
            </div>

            <div className="hero-hosts">
              <span>Organized by</span>
              <strong>ELLUSION</strong>
              <span>×</span>
              <strong>GL Bajaj, Mathura</strong>
              <span>·</span>
              <strong>IEEE SB STB15661</strong>
            </div>
          </div>

          <SunburstEmblem />
        </div>
      </section>

      <MarqueeTapes />

      {/* ==================== DIGITAL PASS SNEAK PEEK ==================== */}
      <PassPreviewSection />

      {/* ==================== ABOUT & STATS ==================== */}
      <section id="about" className="section">
        <div className="container">
          <div className="section-head">
            <span className="ribbon-tag gold"><span>About The Arena</span></span>
            <h2 className="section-title"><span className="light">Where Ideas</span> Become Reality</h2>
            <p className="section-sub">
              Inspired by the spirit of <strong>Kurukshetra</strong> in Mathura — HackAstra 1.0 brings students, designers, and engineers together for 24 focused hours of problem-solving, mentorship, and shipping working products from scratch.
            </p>
          </div>

          <div className="grid-4">
            {(config.stats || []).map((s, i) => (
              <div key={s.label} className={`paper-card taped ${i % 2 ? "alt tilt-r" : "tilt-l"} stat-card`}>
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
                <div className="stat-note">{s.note}</div>
              </div>
            ))}
          </div>

          <div className="cohost-grid">
            {(config.coHosts || []).map((c) => (
              <div key={c.name} className="cohost-card">
                <div className="cohost-role">{c.role}</div>
                <div className="cohost-name">{c.name}</div>
                <div className="cohost-sub">{c.subtitle}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PaperWaves toCream={true} />

      {/* ==================== TRACKS ==================== */}
      <section id="tracks" className="section section-cream">
        <div className="container">
          <div className="section-head">
            <span className="ribbon-tag"><span>7 Battlegrounds</span></span>
            <h2 className="section-title">Tracks &amp; Problem Statements</h2>
            <p className="section-sub">
              Choose one of our seven innovation tracks or bring your boldest idea to Open Innovation.
            </p>
          </div>

          <div className="grid-4">
            {tracks.map((t, i) => (
              <article key={t.id} className={`paper-card track-card ${i % 2 ? "tilt-r" : "tilt-l"}`}>
                <div className="track-icon" aria-hidden="true">{t.icon}</div>
                <h3>{t.name}</h3>
                <p>{t.tagline}</p>
                <div className="track-meta">
                  <span className="badge badge-gold">{t.difficulty}</span>
                  <Link to={`/tracks#${t.id}`}>Statements →</Link>
                </div>
              </article>
            ))}
          </div>

          <div style={{ textAlign: "center", marginTop: 34 }}>
            <Link className="btn btn-blue" to="/tracks">View All Problem Statements &amp; Rubric →</Link>
          </div>
        </div>
      </section>

      <PaperWaves toCream={false} />

      {/* ==================== PRIZES & PERKS ==================== */}
      <section id="prizes" className="section">
        <div className="container">
          <div className="section-head">
            <span className="ribbon-tag gold"><span>Rewards &amp; Glory</span></span>
            <h2 className="section-title"><span className="light">Prizes</span> &amp; Hacker Perks</h2>
            <p className="section-sub">
              Cash prizes, trophies, and recognition for winners — meals, swag, mentorship, and certificates for every confirmed hacker.
            </p>
          </div>

          <div className="podium-grid">
            {(config.prizes || []).map((p) => (
              <div key={p.rank} className={`paper-card prize-card ${p.accent === "gold" ? "gold" : ""}`}>
                <span className="prize-rank">{p.rank} Place</span>
                <div className="prize-amount">{p.amount}</div>
                <h3 style={{ margin: "8px 0" }}>{p.title}</h3>
                <p style={{ margin: 0, fontSize: "0.88rem", opacity: 0.88 }}>{p.note}</p>
              </div>
            ))}
          </div>

          <div className="grid-4" style={{ marginTop: 28 }}>
            {(config.specialAwards || []).map((a) => (
              <div key={a.title} className="paper-card dark" style={{ padding: 20 }}>
                <div style={{ fontSize: "1.6rem", marginBottom: 6 }}>{a.icon}</div>
                <h3 style={{ margin: "0 0 6px", color: "var(--goldl)", fontSize: "1rem" }}>{a.title}</h3>
                <p style={{ margin: 0, fontSize: "0.86rem", color: "rgba(253,241,211,0.86)" }}>{a.detail}</p>
              </div>
            ))}
          </div>

          <div className="perks-grid">
            {(config.perks || []).map((p) => (
              <span key={p} className="perk-pill">✦ {p}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== TIMELINE ==================== */}
      <section id="schedule" className="section section-alt">
        <div className="container">
          <div className="section-head">
            <span className="ribbon-tag maroon"><span>Roadmap To Kickoff</span></span>
            <h2 className="section-title">Event <span className="light">Timeline</span></h2>
            <p className="section-sub">From registrations to the 24-hour sprint and grand closing ceremony.</p>
          </div>

          <div className="milestone-grid">
            {(config.milestones || []).map((m, i) => (
              <div key={m.phase} className={`paper-card taped ${i % 2 ? "alt" : ""}`}>
                <span className="milestone-phase">{m.phase}</span>
                <div className="milestone-date">{m.date}</div>
                <h3 style={{ margin: "6px 0", fontSize: "1.02rem", color: "var(--obsidian)" }}>{m.title}</h3>
                <p style={{ margin: 0, fontSize: "0.88rem" }}>{m.detail}</p>
              </div>
            ))}
          </div>

          <div style={{ textAlign: "center", marginTop: 34 }}>
            <Link className="btn btn-primary" to="/schedule">See Full 24-Hour Schedule →</Link>
          </div>
        </div>
      </section>

      {/* ==================== SPONSORS ==================== */}
      <section id="sponsors" className="section">
        <div className="container">
          <div className="section-head">
            <span className="ribbon-tag gold"><span>Back The Builders</span></span>
            <h2 className="section-title">Sponsors &amp; <span className="light">Partners</span></h2>
          </div>

          {sponsors.length > 0 ? (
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
                  {s.logo ? <img src={s.logo} alt={s.name} loading="lazy" decoding="async" style={{ maxHeight: 54 }} /> : <strong>{s.name}</strong>}
                  <span className="badge badge-gold">{s.tier}</span>
                </a>
              ))}
            </div>
          ) : (
            <div className="paper-card dark taped" style={{ textAlign: "center", padding: "clamp(28px,4vw,44px)", maxWidth: 820, marginInline: "auto" }}>
              <span className="ribbon-tag gold"><span>Partnerships Open</span></span>
              <h3 className="font-display" style={{ margin: "6px 0 12px", fontSize: "clamp(1.5rem,3vw,2.2rem)", color: "var(--goldl)" }}>
                Sponsor the Kurukshetra of Code
              </h3>
              <p style={{ margin: "0 auto 22px", maxWidth: 560, color: "rgba(253,241,211,0.9)" }}>
                Partner with <strong>ELLUSION × GL Bajaj Group of Institutions · IEEE SB STB15661</strong> to connect with national-level student engineers and designers in Mathura.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
                <Link className="btn btn-primary" to="/sponsors#inquire">Become a Sponsor ↗</Link>
                <Link className="btn btn-outline" to="/sponsors">View Tiers &amp; Deck</Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ==================== UNIFIED TEAM PREVIEW ==================== */}
      <section id="team" className="section section-alt">
        <div className="container">
          <div className="section-head">
            <span className="ribbon-tag"><span>The Crew Behind HackAstra</span></span>
            <h2 className="section-title">Organizers, <span className="light">Team &amp; Volunteers</span></h2>
            <p className="section-sub">
              Faculty patrons, ELLUSION, IEEE Student Branch (STB15661), core teams, volunteers, mentors, and judges — everyone on one unified page.
            </p>
          </div>

          <div className="grid-3">
            {people.slice(0, 6).map((p) => (
              <div key={p._id || p.name} className="paper-card mini-person">
                <div className="avatar-circle">
                  {p.photo ? <img src={p.photo} alt={p.name} loading="lazy" decoding="async" /> : p.initials}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: "0.98rem", color: "var(--obsidian)" }}>{p.name}</h3>
                  <p style={{ margin: "2px 0 0", fontSize: "0.8rem" }}><strong>{p.role}</strong> · {p.org}</p>
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: "center", marginTop: 34 }}>
            <Link className="btn btn-cream" to="/team">Meet Everyone Contributing →</Link>
          </div>
        </div>
      </section>

      {/* ==================== VENUE ==================== */}
      <section id="venue" className="section">
        <div className="container">
          <div className="section-head">
            <span className="ribbon-tag gold"><span>Find The Battlefield</span></span>
            <h2 className="section-title"><span className="light">Venue &amp;</span> Travel Guide</h2>
          </div>

          <div className="venue-grid">
            <div className="paper-card taped" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <span className="badge badge-blue">In-Person Venue</span>
                <h3 className="font-display" style={{ margin: "12px 0 6px", fontSize: "1.45rem", color: "var(--wine)" }}>
                  {ev.venueName}
                </h3>
                <p style={{ margin: 0, fontSize: "0.94rem" }}>{ev.cityState}</p>
                <ul className="travel-list">
                  <li><span>🚆</span><span><strong>Railway:</strong> Mathura Junction — direct trains from Delhi NCR, Agra, Jaipur, Lucknow &amp; Mumbai.</span></li>
                  <li><span>🛣️</span><span><strong>Road:</strong> Connected via NH-19 (Delhi–Agra Highway) and Yamuna Expressway.</span></li>
                  <li><span>✈️</span><span><strong>Airports:</strong> Agra (AGR) &amp; New Delhi (DEL).</span></li>
                  <li><span>🪪</span><span><strong>Entry:</strong> Valid college photo ID card + confirmed RSVP pass.</span></li>
                </ul>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                <a className="btn btn-primary btn-sm" href={ev.mapDirectionsUrl} target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a>
                <Link className="btn btn-cream btn-sm" to="/contact">Helpdesk</Link>
              </div>
            </div>

            <div className="map-frame">
              <iframe title="GL Bajaj Group of Institutions Mathura Map" loading="lazy" src={ev.mapEmbedUrl} />
            </div>
          </div>
        </div>
      </section>

      {/* ==================== FAQ ==================== */}
      <section id="faq" className="section section-alt">
        <div className="container">
          <div className="section-head">
            <span className="ribbon-tag maroon"><span>Got Questions?</span></span>
            <h2 className="section-title">Frequently Asked <span className="light">Questions</span></h2>
          </div>

          <div className="pill-group" style={{ justifyContent: "center", marginBottom: 24 }}>
            {faqCats.map((c) => (
              <button key={c} type="button" className={`pill ${faqCat === c ? "active" : ""}`} onClick={() => setFaqCat(c)}>
                {c}
              </button>
            ))}
          </div>

          <div className="accordion">
            {visibleFaqs.map((f, i) => (
              <details key={f._id || f.q} className="acc-item" open={i === 0}>
                <summary><span>{f.q}</span></summary>
                <div className="acc-body">{f.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <MarqueeTapes />
    </>
  );
}
