import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api.js";
import PageHero from "../components/PageHero.jsx";
import MarqueeTapes from "../components/MarqueeTapes.jsx";

export default function VerifyPage() {
  const { code: routeCode } = useParams();
  const navigate = useNavigate();
  const [input, setInput] = useState(routeCode || "");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(Boolean(routeCode));

  useEffect(() => {
    if (!routeCode) {
      setResult(null);
      setLoading(false);
      return;
    }
    setInput(routeCode);
    setLoading(true);
    api
      .verifyPass(routeCode)
      .then((res) => setResult(res))
      .catch((err) => setResult({ valid: false, error: err.message }))
      .finally(() => setLoading(false));
  }, [routeCode]);

  const onSubmit = (e) => {
    e.preventDefault();
    const trimmed = input.trim().toUpperCase();
    if (!trimmed) return;
    navigate(`/verify/${encodeURIComponent(trimmed)}`);
  };

  return (
    <>
      <PageHero
        crumb="Verify Pass"
        tag="QR Gate Verification"
        tagVariant="gold"
        title="Verify"
        highlight="Participant Pass"
        description="Volunteers and guests can verify any HackAstra 1.0 Digital ID Card by scanning its QR code or entering the Participant ID / Verification Code below."
      />

      <section className="section" style={{ paddingTop: 36 }}>
        <div className="container">
          <div className="paper-card taped" style={{ maxWidth: 640, marginInline: "auto" }}>
            <form onSubmit={onSubmit} style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <input
                type="text"
                className="search-input"
                style={{ flex: 1, fontFamily: "monospace", fontWeight: 700, letterSpacing: "0.06em" }}
                placeholder="Enter HA1-27-XXXXXX or HAV-..."
                value={input}
                onChange={(e) => setInput(e.target.value.toUpperCase())}
              />
              <button type="submit" className="btn btn-primary btn-sm">Verify Pass →</button>
            </form>

            {loading && (
              <p style={{ textAlign: "center", marginTop: 24, fontWeight: 600 }}>Checking official database…</p>
            )}

            {!loading && result && result.valid && result.pass && (
              <div style={{ marginTop: 26, textAlign: "center" }}>
                <span className="verify-stamp valid">✓ Verified Official Pass</span>
                <h2 className="font-display" style={{ margin: "16px 0 4px", fontSize: "2rem", color: "var(--obsidian)" }}>
                  {result.pass.name}
                </h2>
                <p style={{ margin: 0, fontSize: "0.94rem", color: "var(--wine)" }}>
                  {result.pass.college} · {result.pass.branch} · {result.pass.yearOfStudy}
                </p>

                <div style={{ marginTop: 20, padding: 18, borderRadius: 14, background: "var(--parchment)", border: "2px solid var(--obsidian)", textAlign: "left", display: "grid", gap: 8, fontSize: "0.92rem" }}>
                  <div><strong>Participant ID:</strong> <code>{result.pass.participantId}</code></div>
                  <div><strong>Status:</strong> <span className={`badge ${result.pass.team ? "badge-green" : "badge-blue"}`}>{result.pass.status}</span></div>
                  <div>
                    <strong>Registered On:</strong>{" "}
                    {result.pass.registeredAt ? new Date(result.pass.registeredAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                  </div>
                  {result.pass.team && (
                    <>
                      <div><strong>Team Name:</strong> {result.pass.team.name} ({result.pass.team.teamId})</div>
                      <div><strong>Team Leader:</strong> {result.pass.team.leaderName} {result.pass.team.isLeader ? "(Pass Holder)" : ""}</div>
                      <div><strong>Track:</strong> {result.pass.team.track} · <strong>Members:</strong> {result.pass.team.memberCount}/{result.pass.team.maxMembers}</div>
                    </>
                  )}
                  <div><strong>Event:</strong> {result.pass.eventName} · {result.pass.eventDate}</div>
                  <div><strong>Venue:</strong> {result.pass.venue}</div>
                </div>
              </div>
            )}

            {!loading && result && !result.valid && (
              <div style={{ marginTop: 26, textAlign: "center" }}>
                <span className="verify-stamp invalid">✕ Pass Not Verified</span>
                <p style={{ margin: "14px 0 0", color: "var(--wine)", fontWeight: 600 }}>
                  {result.error || "No matching registration found."}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <MarqueeTapes />
    </>
  );
}
