import React, { memo, useMemo } from "react";
import { useSite } from "../context/SiteContext.jsx";

const DEFAULT_TOP = ["KURUKSHETRA OF CODE", "विचार से हकीकत तक"];
const DEFAULT_BOTTOM = ["24 HOURS", "BUILD", "INNOVATE", "SHIP"];

function buildLoop(items) {
  const repeated = [...items, ...items, ...items, ...items];
  return [...repeated, ...repeated];
}

function MarqueeTapes() {
  const { config } = useSite();
  const topItems = config.marquees?.top || DEFAULT_TOP;
  const bottomItems = config.marquees?.bottom || DEFAULT_BOTTOM;

  const topLoop = useMemo(() => buildLoop(topItems), [topItems]);
  const bottomLoop = useMemo(() => buildLoop(bottomItems), [bottomItems]);

  const renderTrack = (loop) =>
    loop.map((text, idx) => (
      <React.Fragment key={idx}>
        <span>{text}</span>
        <span className="st">✦</span>
      </React.Fragment>
    ));

  return (
    <div className="tapes" aria-hidden="true">
      <div className="tape t1"><div>{renderTrack(topLoop)}</div></div>
      <div className="tape t2"><div>{renderTrack(bottomLoop)}</div></div>
    </div>
  );
}

export default memo(MarqueeTapes);
