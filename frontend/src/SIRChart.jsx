import React, { useMemo } from "react";

const W = 388, H = 170;
const PAD = { top: 14, right: 14, bottom: 30, left: 42 };
const COLORS = { S: "#38bdf8", I: "#f43f5e", R: "#34d399" };

function buildPath(history, xScale, yScale, key) {
  if (history.length < 2) return "";
  return history
    .map((p, i) => `${i === 0 ? "M" : "L"}${xScale(i).toFixed(1)},${yScale(p[key]).toFixed(1)}`)
    .join(" ");
}

export default function SIRChart({ history, total }) {
  const maxSteps = Math.max(history.length, 60);
  const n = total || 1;
  const xScale = (i) => PAD.left + ((W - PAD.left - PAD.right) * i) / (maxSteps - 1);
  const yScale = (v) => PAD.top + (H - PAD.top - PAD.bottom) * (1 - v / n);

  const sPath = useMemo(() => buildPath(history, xScale, yScale, "S"), [history, n]);
  const iPath = useMemo(() => buildPath(history, xScale, yScale, "I"), [history, n]);
  const rPath = useMemo(() => buildPath(history, xScale, yScale, "R"), [history, n]);

  const yticks = [0, 0.5, 1].map(f => ({ y: yScale(f * n), label: Math.round(f * n) }));

  return (
    <div className="panel">
      <p className="section-label" style={{ color: "#000" }}>Évolution temporelle</p>

      <svg width="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="gs" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLORS.S} stopOpacity="0.18" />
            <stop offset="100%" stopColor={COLORS.S} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="gi" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLORS.I} stopOpacity="0.22" />
            <stop offset="100%" stopColor={COLORS.I} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="gr" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLORS.R} stopOpacity="0.18" />
            <stop offset="100%" stopColor={COLORS.R} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Grid */}
        {yticks.map(({ y, label }) => (
          <g key={label}>
            <line x1={PAD.left} y1={y} x2={W - PAD.right} y2={y}
              stroke="rgba(255,255,255,0.06)" strokeWidth={1} strokeDasharray="4,4" />
            <text x={PAD.left - 8} y={y + 4} textAnchor="end"
              fill="#000" fontSize={10} fontFamily="JetBrains Mono">
              {label}
            </text>
          </g>
        ))}

        {/* Axes */}
        <line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={H - PAD.bottom}
          stroke="rgba(255,255,255,0.12)" strokeWidth={1} />
        <line x1={PAD.left} y1={H - PAD.bottom} x2={W - PAD.right} y2={H - PAD.bottom}
          stroke="rgba(255,255,255,0.12)" strokeWidth={1} />

        {/* Area fills */}
        {sPath && <path d={`${sPath} V${H - PAD.bottom} H${PAD.left} Z`} fill="url(#gs)" />}
        {iPath && <path d={`${iPath} V${H - PAD.bottom} H${PAD.left} Z`} fill="url(#gi)" />}
        {rPath && <path d={`${rPath} V${H - PAD.bottom} H${PAD.left} Z`} fill="url(#gr)" />}

        {/* Lines */}
        {sPath && <path d={sPath} fill="none" stroke={COLORS.S} strokeWidth={2.5} strokeLinejoin="round" />}
        {iPath && <path d={iPath} fill="none" stroke={COLORS.I} strokeWidth={2.5} strokeLinejoin="round" />}
        {rPath && <path d={rPath} fill="none" stroke={COLORS.R} strokeWidth={2.5} strokeLinejoin="round" />}
      </svg>

      {/* Legend */}
      <div className="flex gap-5 mt-2">
        {[
          { label: "Susceptibles", color: COLORS.S },
          { label: "Infectés",     color: COLORS.I },
          { label: "Rétablis",     color: COLORS.R },
        ].map(({ label, color }) => (
          <div key={label} className="flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
            <span className="font-body" style={{ fontSize:"11px", color:"#000" }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}