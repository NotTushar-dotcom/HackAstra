import React, { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { useSite } from "../context/SiteContext.jsx";
import PageHero from "../components/PageHero.jsx";
import MarqueeTapes from "../components/MarqueeTapes.jsx";

export default function TracksPage() {
  const { config, tracks } = useSite();
  const { hash } = useLocation();
  const [active, setActive] = useState(() => hash.replace("#", "") || "all");
  const [query, setQuery] = useState("");

  const filteredTracks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tracks
      .filter((t) => active === "all" || t.id === active)
      .map((t) => {
        const ps = (t.problemStatements || []).filter(
          (item) =>
            !q ||
            item.title.toLowerCase().includes(q) ||
            item.brief.toLowerCase().includes(q) ||
            item.code.toLowerCase().includes(q) ||
            t.name.toLowerCase().includes(q)
        );
        return q && ps.length === 0 ? null : { ...t, problemStatements: ps };
      })
      .filter(Boolean);
  }, [tracks, active, query]);

  return (
    <>
      <PageHero
        crumb="Tracks"
        tag="7 Battlegrounds"
        title="Tracks &"
        highlight="Problem Statements"
        description="Pick your domain, explore draft statements below, or bring your boldest idea to Open Innovation."
      />

      <section className="section" style={{ paddingTop: 36 }}>
        <div className="container">
          <div className="filter-bar">
            <div className="pill-group">
              <button type="button" className={`pill ${active === "all" ? "active" : ""}`} onClick={() => setActive("all")}>
                All Tracks
              </button>
              {tracks.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`pill ${active === t.id ? "active" : ""}`}
                  onClick={() => setActive(t.id)}
                >
                  {t.icon} {t.name}
                </button>
              ))}
            </div>
            <input
              type="search"
              className="search-input"
              placeholder="Search problem statement…"
              aria-label="Search problem statements"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div style={{ display: "grid", gap: 26 }}>
            {filteredTracks.map((t) => (
              <article key={t.id} id={t.id} className="paper-card">
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 14, paddingBottom: 14, marginBottom: 16, borderBottom: "2px dashed rgba(90,15,22,0.22)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div className="track-icon" style={{ width: 56, height: 56, fontSize: "1.7rem" }}>{t.icon}</div>
                    <div>
                      <h2 className="font-display" style={{ margin: 0, color: "var(--wine)", fontSize: "1.5rem" }}>{t.name}</h2>
                      <p style={{ margin: "2px 0 0", fontSize: "0.9rem" }}>{t.description}</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <span className="badge badge-gold">{t.difficulty}</span>
                    <span className="badge badge-blue">{t.bounty}</span>
                  </div>
                </div>

                <div style={{ display: "grid", gap: 14 }}>
                  {(t.problemStatements || []).map((ps) => (
                    <div key={ps.code} style={{ background: "var(--parchment)", border: "2px solid var(--obsidian)", borderRadius: 14, padding: "16px 18px", boxShadow: "0 3px 0 var(--edge)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 6 }}>
                        <span style={{ fontFamily: "monospace", fontWeight: 700, fontSize: "0.8rem", color: "var(--blue)" }}>{ps.code}</span>
                        <span className="badge badge-cream">{ps.difficulty}</span>
                      </div>
                      <h3 style={{ margin: "0 0 4px", fontSize: "1.05rem", color: "var(--obsidian)" }}>{ps.title}</h3>
                      <p style={{ margin: 0, fontSize: "0.9rem" }}>{ps.brief}</p>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <div className="section-head" style={{ marginTop: 64 }}>
            <span className="ribbon-tag gold"><span>How You're Scored</span></span>
            <h2 className="section-title"><span className="light">Judging</span> Rubric (100 pts)</h2>
          </div>

          <div className="grid-3">
            {(config.rubric || []).map((r, i) => (
              <div key={r.title} className={`paper-card ${i === 4 ? "span-2-desktop" : ""} ${i < 3 ? "taped" : ""} ${i === 1 ? "alt" : ""}`}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <strong>{r.title}</strong>
                  <span className={`badge ${r.badgeClass}`}>{r.points} pts</span>
                </div>
                <p style={{ fontSize: "0.88rem", margin: "8px 0 10px" }}>{r.detail}</p>
                <div style={{ height: 10, borderRadius: 999, background: "rgba(59,8,13,0.16)", overflow: "hidden" }}>
                  <span style={{ display: "block", height: "100%", width: `${r.points}%`, background: "linear-gradient(90deg, var(--blue), var(--gold))" }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <MarqueeTapes />
    </>
  );
}
