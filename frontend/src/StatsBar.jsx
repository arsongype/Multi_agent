import React from "react";

export default function StatsBar({ counts, step, total }) {
  if (!counts) return null;
  const { S, I, R } = counts;
  const n = total || 1;

  return (
    <div className="stats-bar">
      <div className="stat stat--s">
        <div className="stat-value">{S}</div>
        <div className="stat-label">Susceptibles</div>
        <div className="stat-pct">{((S / n) * 100).toFixed(1)}%</div>
      </div>
      <div className="stat stat--i">
        <div className="stat-value">{I}</div>
        <div className="stat-label">Infectés</div>
        <div className="stat-pct">{((I / n) * 100).toFixed(1)}%</div>
      </div>
      <div className="stat stat--r">
        <div className="stat-value">{R}</div>
        <div className="stat-label">Rétablis</div>
        <div className="stat-pct">{((R / n) * 100).toFixed(1)}%</div>
      </div>
      <div className="stat stat--step">
        <div className="stat-value">{step ?? 0}</div>
        <div className="stat-label">Étape</div>
      </div>

      {/* Barre de progression */}
      <div className="progress-bar">
        <div className="progress-seg progress-seg--s" style={{ width: `${(S / n) * 100}%` }} />
        <div className="progress-seg progress-seg--i" style={{ width: `${(I / n) * 100}%` }} />
        <div className="progress-seg progress-seg--r" style={{ width: `${(R / n) * 100}%` }} />
      </div>
    </div>
  );
}