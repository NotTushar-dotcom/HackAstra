import React from "react";
import { useSite } from "../context/SiteContext.jsx";
import PageHero from "../components/PageHero.jsx";
import MarqueeTapes from "../components/MarqueeTapes.jsx";

export default function ConductPage() {
  const { config } = useSite();
  const email = config.event?.email || "ellusion@glbajajgroup.org";

  return (
    <>
      <PageHero
        crumb="Code of Conduct"
        tag="Safe & Inclusive Space"
        tagVariant="gold"
        title="Code of"
        highlight="Conduct"
        description="HackAstra 1.0's independent commitment to respect, safety, and inclusion for every attendee."
      />
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="container">
          <article className="paper-card prose-card taped">
            <h2>Our Promise</h2>
            <p>
              Every attendee at <strong>HackAstra 1.0</strong> deserves a welcoming, harassment-free experience regardless of gender, age, disability, physical appearance, ethnicity, religion, college tier, experience level, or technology choices.
            </p>

            <h2>Expected Behavior</h2>
            <ul>
              <li>Be respectful, collaborative, and constructive in mentoring and judging feedback.</li>
              <li>Respect campus property, equipment, Wi-Fi bandwidth, and shared rest zones.</li>
              <li>Ask for consent before photographing or recording individuals up close.</li>
              <li>Follow instructions from organizers, faculty coordinators, and campus security.</li>
            </ul>

            <h2>Unacceptable Behavior</h2>
            <ul>
              <li>Harassment, intimidation, stalking, bullying, or discriminatory jokes/slurs.</li>
              <li>Unwelcome sexual attention, inappropriate imagery, or physical aggression.</li>
              <li>Disrupting talks, demos, or hacking arenas, or tampering with another team's work.</li>
              <li>Possession or use of prohibited substances, alcohol, or unsafe hardware on campus.</li>
            </ul>

            <h2>Reporting an Incident</h2>
            <ul>
              <li><strong>Email:</strong> <a href={`mailto:${email}`} style={{ color: "var(--blue)", fontWeight: 700 }}>{email}</a> (Subject: <em>Urgent CoC Report</em>)</li>
              <li><strong>On-Campus Helpdesk:</strong> Main Registration / Organizer Desk at GL Bajaj Group of Institutions, Mathura.</li>
              <li><strong>Emergency Phone Contacts:</strong> <em>[Add Lead Organizer &amp; Faculty Coordinator numbers before event day]</em></li>
            </ul>
            <p>All reports are handled confidentially and promptly.</p>
          </article>
        </div>
      </section>
      <MarqueeTapes />
    </>
  );
}
