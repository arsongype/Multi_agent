import React from "react";

function SliderRow({ label, name, value, min, max, step, onChange, fmt }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between items-center">
        <span className="font-body" style={{ fontSize:"12px", color:"#000" }}>{label}</span>
        <span className="font-mono" style={{ fontSize:"12px", color:"#000" }}>
          {fmt ? fmt(value) : value}
        </span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(name, parseFloat(e.target.value))} />
    </div>
  );
}

function Divider() {
  return <div style={{ height:1, backgroundColor:"rgba(255,255,255,0.06)", margin:"4px 0" }} />;
}

export default function ControlPanel({
  params, running, tickMs, finished,
  onParamChange, onToggle, onStep, onReset, onTickMsChange, onApply,
}) {
  const r0 = params.beta / params.gamma;
  const r0Color = r0 > 1 ? "var(--color-i)" : "var(--color-r)";
  const r0Hint  = r0 > 1 ? "épidémie probable" : "extinction probable";

  return (
    <div className="panel flex flex-col gap-4">

      {/* Section — Paramètres */}
      <div>
        <p className="section-label" style={{ color: "#000" }}>Paramètres du modèle</p>
        <div className="flex flex-col gap-3">
          <SliderRow label="Nombre d'agents" name="num_agents"
            value={params.num_agents} min={20} max={300} step={10} onChange={onParamChange} />
          <SliderRow label="β — Transmission" name="beta"
            value={params.beta} min={0.01} max={1.0} step={0.01} onChange={onParamChange}
            fmt={v => v.toFixed(2)} />
          <SliderRow label="γ — Guérison" name="gamma"
            value={params.gamma} min={0.01} max={0.3} step={0.01} onChange={onParamChange}
            fmt={v => v.toFixed(2)} />
          <SliderRow label="Rayon de contact (px)" name="contact_radius"
            value={params.contact_radius} min={5} max={50} step={1} onChange={onParamChange} />
          <SliderRow label="Infectés initiaux" name="initial_infected"
            value={params.initial_infected} min={1} max={20} step={1} onChange={onParamChange} />
          <SliderRow label="Vitesse des agents" name="speed"
            value={params.speed} min={0.5} max={5} step={0.1} onChange={onParamChange}
            fmt={v => v.toFixed(1)} />

          {/* R0 indicator */}
          <div className="flex items-center justify-between rounded-lg px-3 py-2"
            style={{ backgroundColor:"var(--color-canvas)", border:"1px solid rgba(0,0,0,0.07)" }}>
            <span className="font-mono" style={{ fontSize:"11px", color:"#000" }}>
              Taux de reproduction R₀
            </span>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold" style={{ fontSize:"18px", color: "#000" }}>
                {r0.toFixed(2)}
              </span>
              <span className="font-body" style={{ fontSize:"10px", color: "#000", opacity:0.7 }}>
                {r0Hint}
              </span>
            </div>
          </div>

          <button onClick={onApply}
            className="w-full py-2 rounded-lg font-body font-semibold tracking-wide transition-all duration-200 active:scale-95 hover:brightness-110"
            style={{ fontSize:"13px", backgroundColor:"rgba(129,140,248,0.12)", border:"1px solid rgba(129,140,248,0.3)", color:"#000" }}>
            ↺ Appliquer &amp; Réinitialiser
          </button>
        </div>
      </div>

      <Divider />

      {/* Section — Vitesse sim */}
      <div>
        <p className="section-label" style={{ color: "#000" }}>Vitesse de simulation</p>
        <SliderRow label="Intervalle par tick" name="tick"
          value={tickMs} min={30} max={500} step={10}
          onChange={(_, v) => onTickMsChange(v)}
          fmt={v => `${v} ms`} />
      </div>

      <Divider />

      {/* Section — Contrôles */}
      <div>
        <p className="section-label" style={{ color: "#000" }}>Contrôles</p>
        <div className="grid gap-2" style={{ gridTemplateColumns:"1fr 1fr 1fr" }}>
          {/* Play/Pause */}
          <button onClick={onToggle} disabled={finished}
            className="py-3 rounded-lg font-body font-semibold transition-all duration-200 active:scale-95 hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed"
            style={{
              fontSize:"14px",
              backgroundColor: running ? "rgba(244,63,94,0.12)" : "rgba(129,140,248,0.12)",
              border: running ? "1px solid rgba(244,63,94,0.3)" : "1px solid rgba(129,140,248,0.3)",
              color: "#000"
            }}>
            {running ? "⏸" : "▶"}
          </button>
          {/* Step */}
          <button onClick={onStep} disabled={running || finished}
            className="py-3 rounded-lg font-body font-semibold transition-all duration-200 active:scale-95 hover:brightness-125 disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ fontSize:"14px", backgroundColor:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)", color:"#000" }}>
            ⏭
          </button>
          {/* Reset */}
          <button onClick={onReset}
            className="py-3 rounded-lg font-body font-semibold transition-all duration-200 active:scale-95 hover:brightness-110"
            style={{ fontSize:"14px", backgroundColor:"rgba(52,211,153,0.1)", border:"1px solid rgba(52,211,153,0.25)", color:"#000" }}>
            ⟳
          </button>
        </div>
        <div className="grid gap-2 mt-1.5" style={{ gridTemplateColumns:"1fr 1fr 1fr" }}>
          {["Lancer / Pause", "Step", "Reset"].map(l => (
            <span key={l} className="text-center font-mono uppercase tracking-wider"
              style={{ fontSize:"8px", color:"#000" }}>{l}</span>
          ))}
        </div>
      </div>

      <Divider />

      {/* Section — Légende */}
      <div>
        <p className="section-label" style={{ color: "#000" }}>Légende des agents</p>
        <div className="flex flex-col gap-2.5">
          {[
            { letter:"S", name:"Susceptible", desc:"Sain, peut être infecté", color:"var(--color-s)",   dot:"bg-sir-s glow-s" },
            { letter:"I", name:"Infecté",     desc:"Contagieux au contact",  color:"var(--color-i)",   dot:"bg-sir-i glow-i" },
            { letter:"R", name:"Rétabli",     desc:"Guéri & immunisé",       color:"var(--color-r)",   dot:"bg-sir-r glow-r" },
          ].map(({ letter, name, desc, color, dot }) => (
            <div key={letter} className="flex items-center gap-3">
              <span className={`w-3 h-3 rounded-full flex-shrink-0 ${dot}`}
                style={{ backgroundColor: color }} />
              <p className="font-body leading-tight" style={{ fontSize:"12px" }}>
                <span className="font-mono font-bold" style={{ color: "#000" }}>{letter} </span>
                <span style={{ color: "#000" }}>{name}</span>
                <span style={{ color: "#000" }}> — {desc}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}