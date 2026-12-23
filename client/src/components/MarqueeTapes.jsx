import React from "react";
import { useSite } from "../context/SiteContext.jsx";

export default function MarqueeTapes() {
  const { config } = useSite();
  const top = config.marquees?.top || ["KURUKSHETRA OF CODE", "विचार से हकीकत तक"];
  const bottom = config.marquees?.bottom || ["24 HOURS", "BUILD", "INNOVATE", "SHIP"];

  const renderTrack = (items) => {
    const repeated = [...items, ...items, ...items, ...items];
    const loop = [...repeated, ...repeated];
    return loop.map((text, idx) => (
      <React.Fragment key={idx}>
        <span>{text}</span>
        <span className="st">✦</span>
      </React.Fragment>
    ));
  };

  return (
    <div className="tapes" aria-hidden="true">
      <div className="tape t1"><div>{renderTrack(top)}</div></div>
      <div className="tape t2"><div>{renderTrack(bottom)}</div></div>
    </div>
  );
}
