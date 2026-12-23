import React from "react";
import { Link } from "react-router-dom";

export default function PageHero({ crumb, tag, tagVariant = "", title, highlight, description, children }) {
  return (
    <section className="page-hero">
      <div className="container">
        <div className="breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span>{crumb}</span>
        </div>
        {tag && (
          <div>
            <span className={`ribbon-tag ${tagVariant}`}><span>{tag}</span></span>
          </div>
        )}
        <h1>
          {title} {highlight && <span>{highlight}</span>}
        </h1>
        {description && <p>{description}</p>}
        {children}
      </div>
    </section>
  );
}
