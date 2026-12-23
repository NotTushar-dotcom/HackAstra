import React, { useState } from "react";
import { api } from "../lib/api.js";
import { useSite } from "../context/SiteContext.jsx";
import PageHero from "../components/PageHero.jsx";

export default function AdminPage() {
  const { refresh, showToast } = useSite();
  const [adminKey, setAdminKey] = useState(() => sessionStorage.getItem("ha_admin_key") || "");
  const [unlocked, setUnlocked] = useState(false);
  const [overview, setOverview] = useState(null);
  const [tab, setTab] = useState("waitlist");
  const [busy, setBusy] = useState(false);

  const [newPerson, setNewPerson] = useState({ name: "", role: "", org: "ELLUSION", category: "volunteers", photo: "" });
  const [newSponsor, setNewSponsor] = useState({ name: "", tier: "Gold", logo: "", url: "" });

  const loadOverview = async (key = adminKey) => {
    setBusy(true);
    try {
      const res = await api.adminOverview(key);
      setOverview(res);
      setUnlocked(true);
      sessionStorage.setItem("ha_admin_key", key);
      showToast("Admin dashboard loaded from MongoDB.");
    } catch (err) {
      showToast(err.message || "Invalid admin key or DB offline.");
    } finally {
      setBusy(false);
    }
  };

  const handleAddPerson = async (e) => {
    e.preventDefault();
    try {
      await api.adminAddPerson(adminKey, newPerson);
      setNewPerson({ name: "", role: "", org: "ELLUSION", category: "volunteers", photo: "" });
      await loadOverview();
      await refresh();
      showToast("Contributor added to MongoDB!");
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeletePerson = async (id) => {
    try {
      await api.adminDeletePerson(adminKey, id);
      await loadOverview();
      await refresh();
      showToast("Contributor removed.");
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleAddSponsor = async (e) => {
    e.preventDefault();
    try {
      await api.adminAddSponsor(adminKey, newSponsor);
      setNewSponsor({ name: "", tier: "Gold", logo: "", url: "" });
      await loadOverview();
      await refresh();
      showToast("Sponsor added to MongoDB!");
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeleteSponsor = async (id) => {
    try {
      await api.adminDeleteSponsor(adminKey, id);
      await loadOverview();
      await refresh();
      showToast("Sponsor removed.");
    } catch (err) {
      showToast(err.message);
    }
  };

  return (
    <>
      <PageHero
        crumb="Admin"
        tag="Organizer Portal"
        tagVariant="gold"
        title="HackAstra"
        highlight="Admin"
        description="View Waitlist, Sponsor Inquiries, and Contact submissions, and manage Contributors & Sponsors directly in MongoDB."
      />

      <section className="section" style={{ paddingTop: 36 }}>
        <div className="container">
          {!unlocked ? (
            <div className="paper-card taped" style={{ maxWidth: 460, marginInline: "auto" }}>
              <h2 className="font-display" style={{ margin: "0 0 8px", color: "var(--wine)", fontSize: "1.45rem" }}>
                Unlock Organizer Dashboard
              </h2>
              <p style={{ margin: "0 0 16px", fontSize: "0.88rem" }}>
                Enter the <code>ADMIN_KEY</code> configured inside <code>server/.env</code>.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  loadOverview();
                }}
                style={{ display: "grid", gap: 12 }}
              >
                <div className="field">
                  <label htmlFor="admin-key">Admin Key</label>
                  <input
                    id="admin-key"
                    type="password"
                    required
                    value={adminKey}
                    onChange={(e) => setAdminKey(e.target.value)}
                    placeholder="Enter ADMIN_KEY"
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  {busy ? "Verifying..." : "Sign In →"}
                </button>
              </form>
            </div>
          ) : (
            <>
              <div className="grid-4" style={{ marginBottom: 28 }}>
                <div className="paper-card stat-card">
                  <div className="stat-value">{overview.waitlist.length}</div>
                  <div className="stat-label">Waitlist Signups</div>
                </div>
                <div className="paper-card stat-card">
                  <div className="stat-value">{overview.sponsorInquiries.length}</div>
                  <div className="stat-label">Sponsor Inquiries</div>
                </div>
                <div className="paper-card stat-card">
                  <div className="stat-value">{overview.messages.length}</div>
                  <div className="stat-label">Contact Messages</div>
                </div>
                <div className="paper-card stat-card">
                  <div className="stat-value">{overview.people.length}</div>
                  <div className="stat-label">Contributors</div>
                </div>
              </div>

              <div className="filter-bar">
                <div className="pill-group">
                  {[
                    ["waitlist", "Waitlist"],
                    ["inquiries", "Sponsor Inquiries"],
                    ["messages", "Messages / Applications"],
                    ["people", "Manage Team & Volunteers"],
                    ["sponsors", "Manage Sponsors"],
                  ].map(([id, label]) => (
                    <button key={id} type="button" className={`pill ${tab === id ? "active" : ""}`} onClick={() => setTab(id)}>
                      {label}
                    </button>
                  ))}
                </div>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => loadOverview()}>
                  Refresh
                </button>
              </div>

              {tab === "waitlist" && (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead><tr><th>Name</th><th>Email</th><th>College</th><th>Joined</th></tr></thead>
                    <tbody>
                      {overview.waitlist.map((w) => (
                        <tr key={w._id}>
                          <td>{w.name}</td><td>{w.email}</td><td>{w.college || "—"}</td>
                          <td>{new Date(w.createdAt).toLocaleString()}</td>
                        </tr>
                      ))}
                      {!overview.waitlist.length && <tr><td colSpan="4">No waitlist entries yet.</td></tr>}
                    </tbody>
                  </table>
                </div>
              )}

              {tab === "inquiries" && (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead><tr><th>Name</th><th>Company</th><th>Email</th><th>Tier</th><th>Status</th><th>Message</th></tr></thead>
                    <tbody>
                      {overview.sponsorInquiries.map((s) => (
                        <tr key={s._id}>
                          <td>{s.name}</td><td>{s.company}</td><td>{s.email}</td><td>{s.tier}</td>
                          <td>
                            <select
                              value={s.status}
                              onChange={async (e) => {
                                await api.adminUpdateInquiryStatus(adminKey, s._id, e.target.value);
                                loadOverview();
                              }}
                            >
                              <option value="new">new</option>
                              <option value="contacted">contacted</option>
                              <option value="confirmed">confirmed</option>
                              <option value="archived">archived</option>
                            </select>
                          </td>
                          <td>{s.message || "—"}</td>
                        </tr>
                      ))}
                      {!overview.sponsorInquiries.length && <tr><td colSpan="6">No sponsor inquiries yet.</td></tr>}
                    </tbody>
                  </table>
                </div>
              )}

              {tab === "messages" && (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead><tr><th>Name</th><th>Email</th><th>Topic</th><th>Status</th><th>Message</th></tr></thead>
                    <tbody>
                      {overview.messages.map((m) => (
                        <tr key={m._id}>
                          <td>{m.name}</td><td>{m.email}</td><td>{m.topic}</td>
                          <td>
                            <select
                              value={m.status}
                              onChange={async (e) => {
                                await api.adminUpdateMessageStatus(adminKey, m._id, e.target.value);
                                loadOverview();
                              }}
                            >
                              <option value="new">new</option>
                              <option value="reviewed">reviewed</option>
                              <option value="resolved">resolved</option>
                            </select>
                          </td>
                          <td>{m.message}</td>
                        </tr>
                      ))}
                      {!overview.messages.length && <tr><td colSpan="5">No messages yet.</td></tr>}
                    </tbody>
                  </table>
                </div>
              )}

              {tab === "people" && (
                <div style={{ display: "grid", gap: 24 }}>
                  <form className="paper-card form-grid" onSubmit={handleAddPerson}>
                    <h3 className="field full" style={{ margin: 0, color: "var(--wine)" }}>Add Contributor / Volunteer / Mentor</h3>
                    <div className="field"><label>Name *</label><input required value={newPerson.name} onChange={(e) => setNewPerson({ ...newPerson, name: e.target.value })} /></div>
                    <div className="field"><label>Role *</label><input required value={newPerson.role} onChange={(e) => setNewPerson({ ...newPerson, role: e.target.value })} /></div>
                    <div className="field"><label>Org / Team</label><input value={newPerson.org} onChange={(e) => setNewPerson({ ...newPerson, org: e.target.value })} /></div>
                    <div className="field">
                      <label>Category</label>
                      <select value={newPerson.category} onChange={(e) => setNewPerson({ ...newPerson, category: e.target.value })}>
                        <option value="faculty">Faculty &amp; Patrons</option>
                        <option value="organizers">Lead Organizers</option>
                        <option value="ellusion">ELLUSION</option>
                        <option value="ieee">IEEE SB STB15661</option>
                        <option value="tech">Tech &amp; Web</option>
                        <option value="design">Design &amp; Media</option>
                        <option value="outreach">Outreach &amp; Sponsors</option>
                        <option value="logistics">Logistics &amp; Ops</option>
                        <option value="volunteers">Volunteers</option>
                        <option value="mentors">Mentors &amp; Judges</option>
                      </select>
                    </div>
                    <div className="field full"><label>Photo URL (optional)</label><input value={newPerson.photo} onChange={(e) => setNewPerson({ ...newPerson, photo: e.target.value })} placeholder="/assets/img/team/name.jpg or https://..." /></div>
                    <div className="field full"><button type="submit" className="btn btn-primary btn-sm">Add to Team &amp; People →</button></div>
                  </form>

                  <div className="table-wrap">
                    <table className="data-table">
                      <thead><tr><th>Name</th><th>Role</th><th>Org</th><th>Category</th><th>Action</th></tr></thead>
                      <tbody>
                        {overview.people.map((p) => (
                          <tr key={p._id}>
                            <td>{p.name}</td><td>{p.role}</td><td>{p.org}</td><td>{p.category}</td>
                            <td><button type="button" className="btn-danger" onClick={() => handleDeletePerson(p._id)}>Delete</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === "sponsors" && (
                <div style={{ display: "grid", gap: 24 }}>
                  <form className="paper-card form-grid" onSubmit={handleAddSponsor}>
                    <h3 className="field full" style={{ margin: 0, color: "var(--wine)" }}>Add Confirmed Sponsor</h3>
                    <div className="field"><label>Name *</label><input required value={newSponsor.name} onChange={(e) => setNewSponsor({ ...newSponsor, name: e.target.value })} /></div>
                    <div className="field"><label>Tier *</label><input required value={newSponsor.tier} onChange={(e) => setNewSponsor({ ...newSponsor, tier: e.target.value })} placeholder="Title / Platinum / Gold / Silver / Community" /></div>
                    <div className="field"><label>Logo URL</label><input value={newSponsor.logo} onChange={(e) => setNewSponsor({ ...newSponsor, logo: e.target.value })} placeholder="/assets/img/sponsors/logo.png" /></div>
                    <div className="field"><label>Website URL</label><input value={newSponsor.url} onChange={(e) => setNewSponsor({ ...newSponsor, url: e.target.value })} placeholder="https://..." /></div>
                    <div className="field full"><button type="submit" className="btn btn-primary btn-sm">Add Sponsor →</button></div>
                  </form>

                  <div className="table-wrap">
                    <table className="data-table">
                      <thead><tr><th>Name</th><th>Tier</th><th>Website</th><th>Action</th></tr></thead>
                      <tbody>
                        {overview.sponsors.map((s) => (
                          <tr key={s._id}>
                            <td>{s.name}</td><td>{s.tier}</td><td>{s.url || "—"}</td>
                            <td><button type="button" className="btn-danger" onClick={() => handleDeleteSponsor(s._id)}>Delete</button></td>
                          </tr>
                        ))}
                        {!overview.sponsors.length && <tr><td colSpan="4">No confirmed sponsors yet.</td></tr>}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
