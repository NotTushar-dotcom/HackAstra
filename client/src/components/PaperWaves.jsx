import React from "react";

export default function PaperWaves({ toCream = true }) {
  if (toCream) {
    return (
      <div className="wave-divider" aria-hidden="true">
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none">
          <path d="M0,45 C240,5 480,75 720,38 C960,2 1200,70 1440,34 L1440,80 L0,80 Z" fill="#e5a93a" />
          <path d="M0,56 C260,24 520,78 820,44 C1080,18 1280,68 1440,48 L1440,80 L0,80 Z" fill="#fdf1d3" />
        </svg>
      </div>
    );
  }
  return (
    <div className="wave-divider" style={{ background: "var(--cream)" }} aria-hidden="true">
      <svg viewBox="0 0 1440 80" preserveAspectRatio="none">
        <path d="M0,34 C280,78 560,6 860,44 C1120,76 1300,14 1440,42 L1440,80 L0,80 Z" fill="#e5a93a" />
        <path d="M0,48 C260,14 540,76 840,40 C1100,10 1300,68 1440,50 L1440,80 L0,80 Z" fill="#8c1a20" />
      </svg>
    </div>
  );
}
