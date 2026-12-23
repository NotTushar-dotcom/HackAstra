import React, { useMemo, useState } from "react";
import { useSite } from "../context/SiteContext.jsx";
import PageHero from "../components/PageHero.jsx";
import MarqueeTapes from "../components/MarqueeTapes.jsx";

export default function SchedulePage() {
  const { schedule, showToast } = useSite();
  const [day, setDay] = useState("all");

  const items = useMemo(
    () => (day === "all" ? schedule : schedule.filter((i) => i.day === day)),
    [schedule, day]
  );

  const badgeColor = (type) => {
    if (type === "Hacking") return "badge-blue";
    if (type === "Ceremony" || type === "Judging") return "badge-obsidian";
    if (type === "Food") return "badge-green";
    return "badge-gold";
  };

  const downloadIcs = () => {
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//HackAstra 1.0//EN",
      "BEGIN:VEVENT",
      "UID:hackastra-1-0@hackastra.xyz",
      "DTSTAMP:20261223T100000Z",
      "DTSTART:20270226T043000Z",
      "DTEND:20270227T043000Z",
      "SUMMARY:HackAstra 1.0 — Kurukshetra of Code",
      "LOCATION:GL Bajaj Group of Institutions, Mathura, Uttar Pradesh, India",
      "DESCRIPTION:24-hour national-level hackathon organized by ELLUSION x IEEE SB STB15661.",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "hackastra-1.0.ics";
    a.click();
    URL.revokeObjectURL(a.href);
    showToast("Calendar invite downloaded!");
  };

  return (
    <>
      <PageHero
        crumb="Schedule"
        tag="26–27 Feb 2027"
        tagVariant="maroon"
        title="24-Hour"
        highlight="Schedule"
        description="Run-of-show for the offline finale at GL Bajaj Group of Institutions, Mathura."
      >
        <div style={{ marginTop: 22 }}>
          <button type="button" className="btn btn-primary" onClick={downloadIcs}>
            Download Calendar Invite (.ics)
          </button>
        </div>
      </PageHero>

      <section className="section" style={{ paddingTop: 36 }}>
        <div className="container">
          <div className="pill-group" style={{ justifyContent: "center", marginBottom: 28 }}>
            <button type="button" className={`pill ${day === "all" ? "active" : ""}`} onClick={() => setDay("all")}>Full 24h Flow</button>
            <button type="button" className={`pill ${day === "day1" ? "active" : ""}`} onClick={() => setDay("day1")}>Day 1 · Fri, 26 Feb</button>
            <button type="button" className={`pill ${day === "day2" ? "active" : ""}`} onClick={() => setDay("day2")}>Day 2 · Sat, 27 Feb</button>
          </div>

          <div style={{ maxWidth: 860, marginInline: "auto", display: "grid", gap: 16 }}>
            {items.map((item) => (
              <div
                key={item._id || `${item.day}-${item.time}-${item.title}`}
                className="paper-card sch-row"
              >
                <div className="sch-time">{item.time}</div>
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.03rem", color: "var(--obsidian)" }}>{item.title}</h3>
                  <p style={{ margin: "3px 0 0", fontSize: "0.84rem" }}>
                    {item.hall} · <strong>{item.day === "day1" ? "Fri, 26 Feb" : "Sat, 27 Feb"}</strong>
                  </p>
                </div>
                <span className={`badge ${badgeColor(item.type)}`}>{item.type}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <MarqueeTapes />
    </>
  );
}
