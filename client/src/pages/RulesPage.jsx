import React from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import MarqueeTapes from "../components/MarqueeTapes.jsx";

export default function RulesPage() {
  return (
    <>
      <PageHero
        crumb="Rules"
        tag="Fair Play"
        tagVariant="maroon"
        title="Official"
        highlight="Rulebook"
        description="Clear, fair guidelines so every team competes on an equal battlefield during the 24-hour sprint."
      />
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="container">
          <article className="paper-card prose-card taped">
            <h2>1. Eligibility &amp; Team Formation</h2>
            <ul>
              <li>Open to undergraduate and postgraduate students from any recognized college or university in India.</li>
              <li>Each team must consist of <strong>2 to 4 members</strong>. Inter-college teams are allowed.</li>
              <li>Every team member must carry a valid college photo ID card during check-in at GL Bajaj Group of Institutions, Mathura.</li>
              <li>Each participant may belong to only <strong>one team</strong>.</li>
            </ul>

            <h2>2. Fresh Work &amp; Pre-Existing Code</h2>
            <ul>
              <li>All core code, models, and designs must be created during the official 24-hour hacking window (26 Feb 2027, 10:00 AM → 27 Feb 2027, 10:00 AM IST).</li>
              <li>Open-source libraries, frameworks, public APIs, pretrained models, and starter boilerplates are permitted — disclose them in your README.</li>
              <li>Submitting a previously built project, copied repository, or someone else's work results in immediate disqualification.</li>
            </ul>

            <h2>3. AI Tools Policy</h2>
            <ul>
              <li>AI coding assistants and APIs are permitted as long as your team understands and can explain the architecture during judging Q&amp;A.</li>
              <li>Do not paste sensitive secrets or private keys into public prompts or repositories.</li>
            </ul>

            <h2>4. Mandatory Submission Checklist</h2>
            <ol>
              <li>Public GitHub / GitLab repository with clean commit history during the event window.</li>
              <li>Clear <code>README.md</code> explaining the problem, architecture, setup steps, and tech stack.</li>
              <li>Working live demo or local runnable prototype shown at the judging expo.</li>
              <li>Short demo video (2–3 min) or pitch deck PDF summarizing impact and roadmap.</li>
            </ol>

            <h2>5. Intellectual Property (IP)</h2>
            <p>
              Teams retain <strong>100% ownership</strong> of the projects they build at HackAstra 1.0. Organizers only request permission to showcase project titles, photos, and demo clips for non-commercial event highlights.
            </p>

            <h2>6. Disqualification &amp; Conduct</h2>
            <p>
              Any violation of the <Link to="/code-of-conduct" style={{ color: "var(--blue)", fontWeight: 700 }}>HackAstra 1.0 Code of Conduct</Link>, plagiarism, or tampering with demos/networks may lead to disqualification. Judges' decisions are final.
            </p>
          </article>
        </div>
      </section>
      <MarqueeTapes />
    </>
  );
}
