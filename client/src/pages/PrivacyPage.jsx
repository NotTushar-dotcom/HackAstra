import React from "react";
import { useSite } from "../context/SiteContext.jsx";
import PageHero from "../components/PageHero.jsx";
import MarqueeTapes from "../components/MarqueeTapes.jsx";

export default function PrivacyPage() {
  const { config } = useSite();
  const email = config.event?.email || "ellusion@glbajajgroup.org";

  return (
    <>
      <PageHero
        crumb="Privacy Policy"
        tag="Your Data Matters"
        tagVariant="maroon"
        title="Privacy"
        highlight="Policy"
        description="Clear, honest details on how HackAstra 1.0 handles participant, volunteer, and sponsor information."
      />
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="container">
          <article className="paper-card prose-card taped">
            <p><strong>Last Updated:</strong> December 2026</p>

            <h2>1. What Information We Collect</h2>
            <ul>
              <li><strong>Waitlist &amp; Contact Forms:</strong> Name, email address, college/organization, and message stored securely in our MongoDB database.</li>
              <li><strong>Event Registration:</strong> Team details, college ID verification, logistics preferences, and optional GitHub/LinkedIn/portfolio links.</li>
              <li><strong>Event Media:</strong> Photos and recap video clips captured during the offline hackathon.</li>
            </ul>

            <h2>2. How We Use Your Data</h2>
            <ul>
              <li>To manage check-in, meals, swag, mentorship scheduling, judging, and certificates.</li>
              <li>To send essential event updates and schedule changes.</li>
              <li>We <strong>never sell</strong> your personal data to third parties.</li>
            </ul>

            <h2>3. Third-Party Sharing</h2>
            <p>
              HackAstra 1.0 is an <strong>independent hackathon</strong>. We do not share your registration data with external hackathon leagues. Resumes or profile details are shared with hiring sponsors <strong>only when you explicitly opt in</strong>.
            </p>

            <h2>4. Data Removal</h2>
            <p>
              Email <a href={`mailto:${email}`} style={{ color: "var(--blue)", fontWeight: 700 }}>{email}</a> with subject <em>"Data Request — HackAstra 1.0"</em> to update or delete your stored record.
            </p>
          </article>
        </div>
      </section>
      <MarqueeTapes />
    </>
  );
}
