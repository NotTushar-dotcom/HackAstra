import React, { memo, useMemo, useState } from "react";

function starPolygon(n, ro, ri) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i * Math.PI) / n;
    const r = i % 2 ? ri : ro;
    pts.push(`${(50 + Math.cos(a) * r).toFixed(1)}% ${(50 + Math.sin(a) * r).toFixed(1)}%`);
  }
  return `polygon(${pts.join(",")})`;
}

function SunburstEmblem() {
  const [logoErr, setLogoErr] = useState(false);
  const [viErr, setViErr] = useState(false);
  const [chErr, setChErr] = useState(false);

  const layers = useMemo(
    () => [
      { bg: "#e5a93a", clip: starPolygon(28, 50, 44), s: 1, dur: "90s", dir: "normal" },
      { bg: "#b8301e", clip: starPolygon(20, 50, 41), s: 0.88, dur: "72s", dir: "reverse" },
      { bg: "#fdf1d3", clip: starPolygon(40, 50, 47), s: 0.78, dur: "120s", dir: "normal" },
    ],
    []
  );

  return (
    <div className="hero-art">
      <div className="emblem-wrap">
        <div className="emblem-sun" aria-hidden="true">
          {layers.map((l, idx) => (
            <i key={idx} className="sl" style={{ "--s": l.s }}>
              <b
                style={{
                  background: l.bg,
                  clipPath: l.clip,
                  "--t": l.dur,
                  animationDirection: l.dir,
                }}
              />
            </i>
          ))}
        </div>

        <div className="emblem-ring">
          {logoErr ? (
            <div style={{ textAlign: "center", padding: 16 }}>
              <div className="font-display" style={{ fontSize: "1.7rem", color: "var(--wine)" }}>
                HackAstra 1.0
              </div>
              <div className="font-hindi" style={{ fontSize: "1.1rem", color: "var(--bronze)", marginTop: 6 }}>
                Kurukshetra of Code
              </div>
              <div style={{ fontSize: "0.72rem", marginTop: 10, opacity: 0.7, color: "var(--obsidian)" }}>
                Run setup_mern_assets.ps1 to load logo.jpg
              </div>
            </div>
          ) : (
            <img
              src="/assets/img/logo.jpg"
              alt="HackAstra 1.0 — Kurukshetra of Code official emblem"
              width="360"
              height="360"
              decoding="async"
              onError={() => setLogoErr(true)}
            />
          )}
        </div>

        {!viErr && (
          <div className="float-frame f1" aria-hidden="true">
            <img src="/assets/img/vignette.webp" alt="" width="106" height="106" loading="lazy" decoding="async" onError={() => setViErr(true)} />
          </div>
        )}
        {!chErr && (
          <div className="float-frame f2" aria-hidden="true">
            <img src="/assets/img/chariot.webp" alt="" width="126" height="126" loading="lazy" decoding="async" onError={() => setChErr(true)} />
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(SunburstEmblem);
