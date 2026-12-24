import React, { memo, useEffect, useState } from "react";

const pad = (n) => String(n).padStart(2, "0");

function compute(targetISO) {
  const target = new Date(targetISO).getTime();
  const diff = Number.isNaN(target) ? 0 : Math.max(0, target - Date.now());
  const s = Math.floor(diff / 1000);
  return {
    d: pad(Math.floor(s / 86400)),
    h: pad(Math.floor((s % 86400) / 3600)),
    m: pad(Math.floor((s % 3600) / 60)),
    s: pad(s % 60),
  };
}

const FlipUnit = memo(function FlipUnit({ value, label }) {
  return (
    <div className="unit">
      <div className="card">
        <span className="sz">{value}</span>
        <div className="h t"><span>{value}</span></div>
        <div className="h b"><span>{value}</span></div>
        <div className="h ft"><span>{value}</span></div>
        <div className="h fb"><span>{value}</span></div>
      </div>
      <label>{label}</label>
    </div>
  );
});

export default function FlipClock({ targetISO }) {
  const [time, setTime] = useState(() => compute(targetISO));

  useEffect(() => {
    const sync = () => {
      if (document.hidden) return;
      const next = compute(targetISO);
      setTime((prev) =>
        prev.d === next.d && prev.h === next.h && prev.m === next.m && prev.s === next.s ? prev : next
      );
    };
    sync();
    const id = setInterval(sync, 1000);
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [targetISO]);

  return (
    <div className="clock" role="timer" aria-label="Countdown to HackAstra 1.0">
      <FlipUnit value={time.d} label="Days" />
      <span className="sep" aria-hidden="true"><i /><i /></span>
      <FlipUnit value={time.h} label="Hours" />
      <span className="sep" aria-hidden="true"><i /><i /></span>
      <FlipUnit value={time.m} label="Minutes" />
      <span className="sep" aria-hidden="true"><i /><i /></span>
      <FlipUnit value={time.s} label="Seconds" />
    </div>
  );
}
