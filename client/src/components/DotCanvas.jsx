import React, { useEffect, useRef } from "react";

export default function DotCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const cx = cv.getContext("2d");
    if (!cx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let W = 0;
    let H = 0;

    const size = () => {
      const r = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = W * r;
      cv.height = H * r;
      cx.setTransform(r, 0, 0, r, 0, 0);
    };

    const draw = (t) => {
      cx.clearRect(0, 0, W, H);
      const step = W < 600 ? 18 : 24;
      cx.beginPath();
      for (let y = step / 2; y < H; y += step) {
        for (let x = step / 2; x < W; x += step) {
          const v = (Math.sin(y * 0.017 + Math.sin(x * 0.008 + t / 2100) * 2.1 - t / 1600) + 1) / 2;
          const rad = 0.45 + v * v * step * 0.34;
          cx.moveTo(x + rad, y);
          cx.arc(x, y, rad, 0, 6.283);
        }
      }
      cx.fillStyle = "rgba(42, 0, 6, 0.22)";
      cx.fill();
      if (!reduce) raf = requestAnimationFrame(draw);
    };

    size();
    const onResize = () => {
      size();
      if (reduce) draw(0);
    };
    window.addEventListener("resize", onResize);
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas id="dots" ref={ref} aria-hidden="true" />;
}
