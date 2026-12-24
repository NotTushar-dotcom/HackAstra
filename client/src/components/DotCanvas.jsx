import React, { useEffect, useRef } from "react";

export default function DotCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const cx = cv.getContext("2d", { alpha: true });
    if (!cx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lowPower =
      (typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 4) ||
      (typeof navigator.deviceMemory === "number" && navigator.deviceMemory <= 4);
    const animate = !reduceMotion && !lowPower;

    let raf = 0;
    let resizeTimer = 0;
    let lastFrame = 0;
    let W = 0;
    let H = 0;
    let step = 32;
    let running = true;

    const FRAME_INTERVAL = 1000 / 24; // Smooth slow wave at ~24fps (cuts CPU/GPU ~60% vs 60fps)

    const size = () => {
      const isMobile = window.innerWidth < 768;
      // Cap DPR tightly so 2x/3x phones and laptops never push 4x–9x extra pixels
      const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth;
      H = window.innerHeight;
      step = isMobile ? 30 : 34;
      cv.width = Math.max(1, Math.floor(W * dpr));
      cv.height = Math.max(1, Math.floor(H * dpr));
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t) => {
      cx.clearRect(0, 0, W, H);
      cx.beginPath();
      const tSlow = t / 2100;
      const tShift = t / 1600;
      const half = step * 0.5;
      const maxR = step * 0.3;

      for (let y = half; y < H; y += step) {
        const yTerm = y * 0.017 - tShift;
        for (let x = half; x < W; x += step) {
          const v = (Math.sin(yTerm + Math.sin(x * 0.008 + tSlow) * 2.1) + 1) * 0.5;
          const rad = 0.5 + v * v * maxR;
          cx.moveTo(x + rad, y);
          cx.arc(x, y, rad, 0, 6.283185);
        }
      }
      cx.fillStyle = "rgba(42, 0, 6, 0.2)";
      cx.fill();
    };

    const loop = (t) => {
      if (!running || document.hidden) return;
      if (t - lastFrame >= FRAME_INTERVAL) {
        lastFrame = t;
        draw(t);
      }
      raf = requestAnimationFrame(loop);
    };

    const onVisibility = () => {
      if (!animate) return;
      if (document.hidden) {
        cancelAnimationFrame(raf);
      } else {
        lastFrame = 0;
        raf = requestAnimationFrame(loop);
      }
    };

    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        size();
        if (!animate) draw(0);
      }, 150);
    };

    size();
    draw(0);
    if (animate) {
      raf = requestAnimationFrame(loop);
    }

    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas id="dots" ref={ref} aria-hidden="true" />;
}
