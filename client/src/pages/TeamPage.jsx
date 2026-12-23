import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSite } from "../context/SiteContext.jsx";
import PageHero from "../components/PageHero.jsx";
import MarqueeTapes from "../components/MarqueeTapes.jsx";

const GROUP_ORDER = [
  "faculty",
  "organizers",
  "ieee",
  "tech",
  "design",
  "outreach",
  "logistics",
  "mentors",
];

export default function TeamPage() {
  const { config, people } = useSite();
  const [activeCat, setActiveCat] = useState("all");
  const [query, setQuery] = useState("");

  const categories = config.peopleCategories || [{ id: "all", label: "Everyone" }];
  const catLabelMap = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c.label])),
    [categories]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return people.filter((p) => {
      const catOk =
        activeCat === "all" ||
        p.category === activeCat ||
        (Array.isArray(p.tags) && p.tags.includes(activeCat));
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        (p.org || "").toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [people, activeCat, query]);

  const nonVolunteers = useMemo(
    () => filtered.filter((p) => p.category !== "volunteers"),
    [filtered]
  );
  const volunteers = useMemo(
    () => filtered.filter((p) => p.category === "volunteers"),
    [filtered]
  );

  const renderCard = (p, idx) => (
    <article
      key={p._id || `${p.name}-${idx}`}
      className={`paper-card person-card ${idx % 3 === 0 ? "tilt-l" : idx % 3 === 2 ? "tilt-r" : ""}`}
    >
      <div className="person-avatar">
        {p.photo ? <img src={p.photo} alt={p.name} /> : p.initials || "HA"}
      </div>
      <h3 style={{ margin: "4px 0 0", fontSize: "1.05rem", color: "var(--obsidian)" }}>{p.name}</h3>
      <p style={{ margin: 0, fontSize: "0.86rem", fontWeight: 600, color: "var(--wine)" }}>{p.role}</p>
      <p style={{ margin: 0, fontSize: "0.78rem", color: "rgba(90,15,22,0.78)" }}>{p.org}</p>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 6, marginTop: 4 }}>
        {(p.tags || []).slice(0, 2).map((t) => (
          <span key={t} className={`badge ${t === "ieee" ? "badge-blue" : t === "faculty" ? "badge-obsidian" : "badge-gold"}`}>
            {catLabelMap[t] || t}
          </span>
        ))}
      </div>
      {p.links && (
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          {Object.entries(p.links)
            .filter(([, url]) => Boolean(url))
            .map(([label, url]) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="badge badge-obsidian"
                style={{ textDecoration: "none" }}
              >
                {label}
              </a>
            ))}
        </div>
      )}
    </article>
  );

  return (
    <>
      <PageHero
        crumb="Team & Contributors"
        tag="One Unified Directory"
        title="The People"
        highlight="Behind HackAstra"
        description="Faculty Patrons, Lead Organizers, ELLUSION, IEEE Student Branch (STB15661), Core Teams, Volunteers, Mentors, and Judges — everyone contributing on one single page."
      />

      <section className="section" style={{ paddingTop: 36 }}>
        <div className="container">
          <div className="filter-bar">
            <div className="pill-group" role="tablist" aria-label="Filter contributors">
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={activeCat === c.id}
                  className={`pill ${activeCat === c.id ? "active" : ""}`}
                  onClick={() => setActiveCat(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <input
              type="search"
              className="search-input"
              placeholder="Search name, role, or team…"
              aria-label="Search contributors"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div style={{ fontSize: "0.86rem", color: "var(--goldl)", fontWeight: 600, marginBottom: 8 }}>
            Showing {filtered.length} contributor{filtered.length === 1 ? "" : "s"} ({catLabelMap[activeCat] || activeCat})
          </div>

          {filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--goldl)", fontWeight: 600 }}>
              No contributors matched "{query}". Try another filter.
            </div>
          ) : activeCat === "all" && !query.trim() ? (
            GROUP_ORDER.map((gid) => {
              const list = nonVolunteers.filter((p) => p.category === gid);
              if (!list.length) return null;
              return (
                <div key={gid}>
                  <div className="group-heading">
                    <h2>{catLabelMap[gid] || gid}</h2>
                    <span className="badge badge-gold">{list.length}</span>
                  </div>
                  <div className="grid-4">{list.map(renderCard)}</div>
                </div>
              );
            })
          ) : (
            nonVolunteers.length > 0 && (
              <div className="grid-4" style={{ marginTop: 14 }}>
                {nonVolunteers.map(renderCard)}
              </div>
            )
          )}

          {volunteers.length > 0 && (
            <div>
              <div className="group-heading">
                <h2>Volunteers</h2>
                <span className="badge badge-green">{volunteers.length} Contributors</span>
              </div>
              <div className="paper-card">
                <p style={{ margin: "0 0 14px", fontSize: "0.9rem" }}>
                  Huge shoutout to every volunteer powering check-in, hospitality, hacking arenas, tech support, stage ops, and media!
                </p>
                <div className="volunteer-wall">
                  {volunteers.map((v, i) => (
                    <span key={v._id || `${v.name}-${i}`} className="vol-chip">
                      🙌 {v.name} — {v.role}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="paper-card dark taped" style={{ marginTop: 56, textAlign: "center", padding: "36px 24px" }}>
            <span className="ribbon-tag gold"><span>Join The Crew</span></span>
            <h2 className="font-display" style={{ margin: "6px 0 10px", color: "var(--goldl)", fontSize: "clamp(1.4rem,3vw,2rem)" }}>
              Want to Volunteer, Mentor, or Judge?
            </h2>
            <p style={{ margin: "0 auto 20px", maxWidth: 560, color: "rgba(253,241,211,0.9)" }}>
              Organizers can also add or remove contributors live from the <Link to="/admin" style={{ color: "var(--goldl)", fontWeight: 700 }}>Admin Dashboard</Link>.
            </p>
            <Link className="btn btn-primary" to="/contact#apply">Apply to Contribute ↗</Link>
          </div>
        </div>
      </section>

      <MarqueeTapes />
    </>
  );
}
