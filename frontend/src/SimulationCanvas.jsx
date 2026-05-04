import React, { useRef, useEffect, useState } from "react";

const COLORS = {
  S: { fill: "#38bdf8", glow: "rgba(56,189,248,0.32)", ring: "rgba(56,189,248,0.5)" },
  I: { fill: "#f43f5e", glow: "rgba(244,63,94,0.48)", ring: "rgba(244,63,94,0.7)" },
  R: { fill: "#34d399", glow: "rgba(52,211,153,0.28)", ring: "rgba(52,211,153,0.4)" },
};

export default function SimulationCanvas({ agents, width = 640, height = 400 }) {
  const wrapperRef = useRef(null);
  const canvasRef = useRef(null);
  const [size, setSize] = useState({ w: width, h: height });

  // Resize observer to make canvas responsive
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    function updateSize() {
      const w = Math.max(200, el.clientWidth);
      const h = Math.max(150, Math.round((height / width) * w));
      setSize({ w, h });
    }

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, [width, height]);

  // Draw on canvas; scale agent positions from original width/height
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    // Ensure backing store size matches displayed size for crisp rendering
    canvas.width = size.w * devicePixelRatio;
    canvas.height = size.h * devicePixelRatio;
    canvas.style.width = `${size.w}px`;
    canvas.style.height = `${size.h}px`;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);

    // Background
    ctx.fillStyle = "#050b14";
    ctx.fillRect(0, 0, size.w, size.h);

    // Dot grid (scaled)
    ctx.fillStyle = "rgba(255,255,255,0.022)";
    const step = 32;
    for (let x = 25; x < size.w; x += step) {
      for (let y = 25; y < size.h; y += step) {
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const sx = size.w / width;
    const sy = size.h / height;

    agents.forEach((agent) => {
      const col = COLORS[agent.state] || COLORS.S;
      const isI = agent.state === "I";
      const r = isI ? 5.5 : 4;
      const ax = agent.x * sx;
      const ay = agent.y * sy;

      // Glow
      const grad = ctx.createRadialGradient(ax, ay, 0, ax, ay, isI ? 20 : 13);
      grad.addColorStop(0, col.glow);
      grad.addColorStop(1, "transparent");
      ctx.beginPath();
      ctx.arc(ax, ay, isI ? 20 : 13, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Ring for infected
      if (isI) {
        ctx.beginPath();
        ctx.arc(ax, ay, 9, 0, Math.PI * 2);
        ctx.strokeStyle = col.ring;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Core
      ctx.beginPath();
      ctx.arc(ax, ay, r, 0, Math.PI * 2);
      ctx.fillStyle = col.fill;
      ctx.fill();
    });
  }, [agents, size, width, height]);

  return (
    <div ref={wrapperRef} className="w-full">
      <canvas ref={canvasRef} className="w-full rounded-xl block"
        style={{ border: "1px solid rgba(255,255,255,0.06)", boxShadow: "0 0 60px rgba(129,140,248,0.05)" }} />
    </div>
  );
}