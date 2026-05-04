import React, { useState, useEffect, useRef, useCallback } from "react";
import SimulationCanvas from "./SimulationCanvas";
import SIRChart from "./SIRChart";
import ControlPanel from "./ControlPanel";
import StatsBar from "./StatsBar";

const API = "http://localhost:5000/api";

const DEFAULT_PARAMS = {
  num_agents: 120,
  beta: 0.35,
  gamma: 0.04,
  contact_radius: 18,
  initial_infected: 3,
  speed: 1.8,
  width: 640,
  height: 400,
};

export default function App() {
  const [simId, setSimId]       = useState(null);
  const [simState, setSimState] = useState(null);
  const [params, setParams]     = useState(DEFAULT_PARAMS);
  const [running, setRunning]   = useState(false);
  const [tickMs, setTickMs]     = useState(100);
  const intervalRef = useRef(null);

  const createSim = useCallback(async (p = params) => {
    setRunning(false);
    const res = await fetch(`${API}/simulation/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(p),
    });
    const data = await res.json();
    setSimId(data.sim_id);
    setSimState(data);
  }, [params]);

  useEffect(() => { createSim(); }, []);

  const doTick = useCallback(async () => {
    if (!simId) return;
    const res = await fetch(`${API}/simulation/${simId}/tick`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ steps: 1 }),
    });
    const data = await res.json();
    setSimState(data);
    if (data.finished) setRunning(false);
  }, [simId]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(doTick, tickMs);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, doTick, tickMs]);

  const handleParamChange = (key, value) =>
    setParams((p) => ({ ...p, [key]: value }));

  const finished = simState?.finished ?? false;

  return (
    <div className="min-h-screen" style={{ backgroundColor: "var(--color-canvas)" }}>
      {/* HEADER */}
      <header
        className="flex items-center justify-between px-7 py-4 sticky top-0 z-10 backdrop-blur-sm"
        style={{ backgroundColor: "rgba(11,21,38,0.9)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}
      >
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
            style={{ backgroundColor:"rgba(129,140,248,0.15)", border:"1px solid rgba(129,140,248,0.3)", color:"var(--color-accent)" }}>
            ⬡
          </div>
          <div>
            <h1 className="font-display tracking-widest text-white leading-none" style={{ fontSize:"28px" }}>
              SIR MULTI-AGENT
            </h1>
            <p className="font-mono mt-1" style={{ fontSize:"10px", letterSpacing:"0.2em", color:"rgba(255,255,255,0.4)" }}>
              MODÈLE DE PROPAGATION ÉPIDÉMIQUE
            </p>
          </div>
        </div>
        {finished ? (
          <span className="font-mono px-4 py-1.5 rounded-full" style={{ fontSize:"12px", backgroundColor:"rgba(52,211,153,0.12)", color:"var(--color-r)", border:"1px solid rgba(52,211,153,0.3)" }}>
            ✓ Épidémie terminée
          </span>
        ) : running ? (
          <span className="font-mono px-4 py-1.5 rounded-full animate-pulse2" style={{ fontSize:"12px", backgroundColor:"rgba(244,63,94,0.12)", color:"var(--color-i)", border:"1px solid rgba(244,63,94,0.3)" }}>
            ● Simulation active
          </span>
        ) : (
          <span className="font-mono px-4 py-1.5 rounded-full" style={{ fontSize:"12px", backgroundColor:"rgba(129,140,248,0.12)", color:"var(--color-accent)", border:"1px solid rgba(129,140,248,0.3)" }}>
            ⏸ En pause
          </span>
        )}
      </header>

      {/* GRID */}
      <main className="grid gap-5 p-6 mx-auto animate-fadeIn"
        style={{ gridTemplateColumns:"1fr minmax(280px,420px)", maxWidth:"1280px" }}>
        <div className="flex flex-col gap-4">
          <SimulationCanvas agents={simState?.agents || []} width={DEFAULT_PARAMS.width} height={DEFAULT_PARAMS.height} />
          <StatsBar counts={simState?.counts} step={simState?.step} total={params.num_agents} />
        </div>
        <div className="flex flex-col gap-4">
          <SIRChart history={simState?.history || []} total={params.num_agents} />
          <ControlPanel params={params} running={running} tickMs={tickMs} finished={finished}
            onParamChange={handleParamChange} onToggle={() => setRunning(r => !r)}
            onStep={doTick} onReset={() => createSim(params)}
            onTickMsChange={setTickMs} onApply={() => createSim(params)} />
        </div>
      </main>
    </div>
  );
}