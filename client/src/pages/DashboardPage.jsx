import React, { useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useSite } from "../context/SiteContext.jsx";
import PageHero from "../components/PageHero.jsx";
import DigitalPass from "../components/DigitalPass.jsx";
import MarqueeTapes from "../components/MarqueeTapes.jsx";

export default function DashboardPage() {
  const {
    user,
    team,
    authLoading,
    isAuthenticated,
    logout,
    registerForEvent,
    createTeam,
    joinTeam,
    leaveTeam,
  } = useAuth();
  const { tracks, showToast } = useSite();

  const regRef = useRef(null);
  const createTeamRef = useRef(null);
  const joinTeamRef = useRef(null);

  const [regForm, setRegForm] = useState({
    college: "",
    phone: "",
    yearOfStudy: "2nd Year",
    branch: "",
    trackInterest: "AI / GenAI",
    agreeConduct: false,
  });
  const [teamForm, setTeamForm] = useState({ name: "", track: "AI / GenAI" });
  const [joinCode, setJoinCode] = useState("");
  const [busy, setBusy] = useState("");

  if (authLoading) {
    return (
      <PageHero
        crumb="Dashboard"
        tag="Participant Portal"
        title="Loading Your"
        highlight="Pass..."
      />
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: "/dashboard" }} replace />;
  }

  const scrollTo = (ref) => ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });

  const handleRegister = async (e) => {
    e.preventDefault();
    setBusy("register");
    try {
      const res = await registerForEvent(regForm);
      showToast(res.message || "Registration confirmed!");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      showToast(err.message || "Could not complete registration.");
    } finally {
      setBusy("");
    }
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    setBusy("create-team");
    try {
      const res = await createTeam(teamForm);
      setTeamForm({ name: "", track: teamForm.track });
      showToast(res.message || "Team created!");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      showToast(err.message || "Could not create team.");
    } finally {
      setBusy("");
    }
  };

  const handleJoinTeam = async (e) => {
    e.preventDefault();
    setBusy("join-team");
    try {
      const res = await joinTeam({ code: joinCode });
      setJoinCode("");
      showToast(res.message || "Joined team!");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      showToast(err.message || "Could not join team.");
    } finally {
      setBusy("");
    }
  };

  const handleLeaveTeam = async () => {
    try {
      const res = await leaveTeam();
      showToast(res.message || "Left team.");
    } catch (err) {
      showToast(err.message || "Could not leave team.");
    }
  };

  const copyInvite = async () => {
    if (!team?.inviteCode) return;
    try {
      await navigator.clipboard.writeText(team.inviteCode);
      showToast(`Invite code copied: ${team.inviteCode}`);
    } catch {
      showToast(`Invite code: ${team.inviteCode}`);
    }
  };

  const trackNames = tracks.length
    ? tracks.map((t) => t.name)
    : ["AI / GenAI", "Web 3.0", "HealthTech", "EdTech", "FinTech", "Sustainability", "Open Innovation"];

  return (
    <>
      <PageHero
        crumb="Dashboard"
        tag={user.registered ? "Official Pass Holder" : "Action Needed"}
        tagVariant={user.registered ? "gold" : ""}
        title="Participant"
        highlight="Dashboard"
        description={`Signed in as ${user.name} (${user.email}).`}
      >
        <div style={{ marginTop: 18 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={logout}>
            Sign Out
          </button>
        </div>
      </PageHero>

      <section className="section" style={{ paddingTop: 34 }}>
        <div className="container">
          {/* PROMINENT DIGITAL HACKATHON ID CARD / PASS */}
          <DigitalPass
            user={user}
            team={team}
            onRegisterClick={() => scrollTo(regRef)}
            onCreateTeamClick={() => scrollTo(createTeamRef)}
            onJoinTeamClick={() => scrollTo(joinTeamRef)}
            onLeaveTeam={handleLeaveTeam}
          />

          {/* STATE 1: NOT REGISTERED -> Registration Form */}
          {!user.registered && (
            <div ref={regRef} style={{ maxWidth: 760, margin: "48px auto 0" }}>
              <div className="paper-card taped">
                <div style={{ textAlign: "center", marginBottom: 20 }}>
                  <span className="ribbon-tag"><span>Step 1 · Activate Pass</span></span>
                  <h2 className="font-display" style={{ margin: "6px 0 6px", color: "var(--wine)", fontSize: "1.65rem" }}>
                    Complete Your Registration
                  </h2>
                  <p style={{ margin: 0, fontSize: "0.9rem" }}>
                    Submit your college details to generate your unique Participant ID and scannable QR gate pass.
                  </p>
                </div>

                <form className="form-grid" onSubmit={handleRegister}>
                  <div className="field full">
                    <label htmlFor="reg-college">College / University *</label>
                    <input
                      id="reg-college"
                      required
                      placeholder="e.g. GL Bajaj Group of Institutions, Mathura"
                      value={regForm.college}
                      onChange={(e) => setRegForm({ ...regForm, college: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="reg-phone">Phone Number *</label>
                    <input
                      id="reg-phone"
                      type="tel"
                      required
                      placeholder="+91 98XXXXXXXX"
                      value={regForm.phone}
                      onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="reg-year">Year of Study *</label>
                    <select
                      id="reg-year"
                      value={regForm.yearOfStudy}
                      onChange={(e) => setRegForm({ ...regForm, yearOfStudy: e.target.value })}
                    >
                      <option>1st Year</option>
                      <option>2nd Year</option>
                      <option>3rd Year</option>
                      <option>4th Year</option>
                      <option>Postgraduate</option>
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="reg-branch">Branch / Program *</label>
                    <input
                      id="reg-branch"
                      required
                      placeholder="e.g. B.Tech CSE / AI-ML"
                      value={regForm.branch}
                      onChange={(e) => setRegForm({ ...regForm, branch: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="reg-track">Preferred Track</label>
                    <select
                      id="reg-track"
                      value={regForm.trackInterest}
                      onChange={(e) => setRegForm({ ...regForm, trackInterest: e.target.value })}
                    >
                      {trackNames.map((name) => (
                        <option key={name}>{name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field full" style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                    <input
                      id="reg-agree"
                      type="checkbox"
                      style={{ width: "auto" }}
                      checked={regForm.agreeConduct}
                      onChange={(e) => setRegForm({ ...regForm, agreeConduct: e.target.checked })}
                    />
                    <label htmlFor="reg-agree" style={{ fontWeight: 500, fontSize: "0.88rem" }}>
                      I agree to the <Link to="/rules" style={{ color: "var(--blue)", fontWeight: 700 }}>Official Rulebook</Link> and{" "}
                      <Link to="/code-of-conduct" style={{ color: "var(--blue)", fontWeight: 700 }}>HackAstra 1.0 Code of Conduct</Link>.
                    </label>
                  </div>
                  <div className="field full">
                    <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={busy === "register"}>
                      {busy === "register" ? "Activating Pass…" : "Register & Generate My Digital Pass ↗"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* STATE 2: REGISTERED (NO TEAM YET) -> Create / Join Team */}
          {user.registered && !team && (
            <div className="grid-2" style={{ maxWidth: 960, margin: "44px auto 0" }}>
              <div ref={createTeamRef} className="paper-card taped">
                <span className="badge badge-gold">Option A</span>
                <h2 className="font-display" style={{ margin: "10px 0 6px", color: "var(--wine)", fontSize: "1.45rem" }}>
                  Create a Team
                </h2>
                <p style={{ margin: "0 0 16px", fontSize: "0.88rem" }}>
                  Start a new squad (2–4 members) and get a shareable 6-character invite code for your teammates.
                </p>
                <form className="form-grid" onSubmit={handleCreateTeam}>
                  <div className="field full">
                    <label htmlFor="team-name">Team Name *</label>
                    <input
                      id="team-name"
                      required
                      minLength={2}
                      placeholder="e.g. Chakravyuh Coders"
                      value={teamForm.name}
                      onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })}
                    />
                  </div>
                  <div className="field full">
                    <label htmlFor="team-track">Team Track</label>
                    <select
                      id="team-track"
                      value={teamForm.track}
                      onChange={(e) => setTeamForm({ ...teamForm, track: e.target.value })}
                    >
                      {trackNames.map((name) => (
                        <option key={name}>{name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field full">
                    <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={busy === "create-team"}>
                      {busy === "create-team" ? "Creating…" : "Create Team & Become Leader →"}
                    </button>
                  </div>
                </form>
              </div>

              <div ref={joinTeamRef} className="paper-card taped alt">
                <span className="badge badge-blue">Option B</span>
                <h2 className="font-display" style={{ margin: "10px 0 6px", color: "var(--wine)", fontSize: "1.45rem" }}>
                  Join a Team
                </h2>
                <p style={{ margin: "0 0 16px", fontSize: "0.88rem" }}>
                  Enter the invite code (or Team ID like <code>HAT-XXXX</code>) shared by your Team Leader.
                </p>
                <form className="form-grid" onSubmit={handleJoinTeam}>
                  <div className="field full">
                    <label htmlFor="join-code">Invite Code or Team ID *</label>
                    <input
                      id="join-code"
                      required
                      placeholder="e.g. K7M2P9"
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                      style={{ fontFamily: "monospace", letterSpacing: "0.1em", fontWeight: 700 }}
                    />
                  </div>
                  <div className="field full">
                    <button type="submit" className="btn btn-blue" style={{ width: "100%" }} disabled={busy === "join-team"}>
                      {busy === "join-team" ? "Joining…" : "Join Team & Update Pass →"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* STATE 3: TEAM JOINED -> Team Roster & Invite Code */}
          {user.registered && team && (
            <div style={{ maxWidth: 960, margin: "44px auto 0" }}>
              <div className="paper-card dark taped">
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 14, marginBottom: 18 }}>
                  <div>
                    <span className="badge badge-green">Team Confirmed · {team.members.length}/{team.maxMembers} Members</span>
                    <h2 className="font-display" style={{ margin: "10px 0 2px", color: "var(--goldl)", fontSize: "1.65rem" }}>
                      {team.name}
                    </h2>
                    <div style={{ fontSize: "0.88rem", color: "rgba(253,241,211,0.85)" }}>
                      Team ID: <strong>{team.teamId}</strong> · Track: <strong>{team.track}</strong>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <button type="button" className="btn btn-primary btn-sm" onClick={copyInvite}>
                      Invite Code: {team.inviteCode} ⧉
                    </button>
                    <button type="button" className="btn-danger" onClick={handleLeaveTeam}>
                      Leave Team
                    </button>
                  </div>
                </div>

                <div className="grid-2">
                  {team.members.map((m) => (
                    <div
                      key={m.id}
                      style={{
                        background: "rgba(253,241,211,0.08)",
                        border: "1.5px solid rgba(246,207,107,0.35)",
                        borderRadius: 14,
                        padding: "14px 16px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <div>
                        <strong style={{ color: "var(--cream)" }}>{m.name}</strong>
                        <div style={{ fontSize: "0.78rem", color: "rgba(253,241,211,0.78)" }}>
                          <code>{m.participantId}</code> {m.college ? `· ${m.college}` : ""}
                        </div>
                      </div>
                      {m.isLeader && <span className="badge badge-gold">Leader</span>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Event-Day Check-In Strip */}
          <div className="grid-3" style={{ maxWidth: 960, margin: "36px auto 0" }}>
            <div className="paper-card" style={{ padding: 20 }}>
              <strong>🪪 Valid College ID</strong>
              <p style={{ margin: "6px 0 0", fontSize: "0.86rem" }}>Required alongside your Digital QR Pass at check-in.</p>
            </div>
            <div className="paper-card" style={{ padding: 20 }}>
              <strong>📍 Venue &amp; Reporting</strong>
              <p style={{ margin: "6px 0 0", fontSize: "0.86rem" }}>GL Bajaj Group of Institutions, Mathura · 26 Feb 2027, 8:30 AM.</p>
            </div>
            <div className="paper-card" style={{ padding: 20 }}>
              <strong>💻 Essentials</strong>
              <p style={{ margin: "6px 0 0", fontSize: "0.86rem" }}>Laptop, charger, power strip, water bottle &amp; warm hoodie.</p>
            </div>
          </div>
        </div>
      </section>

      <MarqueeTapes />
    </>
  );
}
