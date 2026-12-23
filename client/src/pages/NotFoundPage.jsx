import React from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";

export default function NotFoundPage() {
  return (
    <PageHero
      crumb="404"
      tag="Lost In Kurukshetra"
      title="Page"
      highlight="Not Found"
      description="Looks like that arrow missed its mark. Head back to the main HackAstra 1.0 arena."
    >
      <div style={{ marginTop: 24 }}>
        <Link className="btn btn-primary" to="/">Return Home →</Link>
      </div>
    </PageHero>
  );
}
