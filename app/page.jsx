"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BookmarkPlus,
  Cpu,
  Gauge,
  RotateCcw,
  Sliders,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react";
import { BUILTIN_PRESETS, PLAYGROUNDS } from "@/lib/presets";
import { buildCssLinearEasing, simulateSpring } from "@/lib/springPhysics";
import SpringCurveChart from "@/components/SpringCurveChart";
import MotionPlaygrounds from "@/components/MotionPlaygrounds";
import EasingRaceTrack from "@/components/EasingRaceTrack";
import CodeExportPanel from "@/components/CodeExportPanel";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8081";

export default function SpringLabPage() {
  const [presets, setPresets] = useState(BUILTIN_PRESETS);
  const [selectedPresetId, setSelectedPresetId] = useState(BUILTIN_PRESETS[0].id);
  const [stiffness, setStiffness] = useState(BUILTIN_PRESETS[0].stiffness);
  const [damping, setDamping] = useState(BUILTIN_PRESETS[0].damping);
  const [mass, setMass] = useState(BUILTIN_PRESETS[0].mass);
  const [velocity, setVelocity] = useState(BUILTIN_PRESETS[0].velocity);

  const [activePlayground, setActivePlayground] = useState("button");
  const [showVelocity, setShowVelocity] = useState(true);
  const [includeReducedMotion, setIncludeReducedMotion] = useState(true);
  const [previewReduced, setPreviewReduced] = useState(false);
  const [raceActive, setRaceActive] = useState(false);

  const [apiOnline, setApiOnline] = useState(false);
  const [newPresetName, setNewPresetName] = useState("");
  const [saving, setSaving] = useState(false);

  // Fetch presets from FastAPI backend if running
  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/presets`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.presets)) {
          setPresets(data.presets);
          setApiOnline(true);
        }
      })
      .catch(() => {
        if (active) setApiOnline(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Keyboard shortcuts: Space to race, 1-6 to switch playground
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (e.code === "Space") {
        e.preventDefault();
        setRaceActive((v) => !v);
      } else if (e.key >= "1" && e.key <= "6") {
        const idx = Number(e.key) - 1;
        if (PLAYGROUNDS[idx]) setActivePlayground(PLAYGROUNDS[idx].id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const currentPreset = useMemo(
    () => presets.find((p) => p.id === selectedPresetId) || presets[0],
    [presets, selectedPresetId]
  );

  const simulation = useMemo(
    () => simulateSpring({ stiffness, damping, mass, velocity }),
    [stiffness, damping, mass, velocity]
  );

  const linearEasing = useMemo(
    () => buildCssLinearEasing(simulation, 28),
    [simulation]
  );

  const selectPreset = (preset) => {
    setSelectedPresetId(preset.id);
    setStiffness(preset.stiffness);
    setDamping(preset.damping);
    setMass(preset.mass);
    setVelocity(preset.velocity);
  };

  const snapCriticalDamping = () => {
    const critical = Math.round(2 * Math.sqrt(stiffness * mass));
    setDamping(critical);
  };

  const handleSavePreset = async (e) => {
    e.preventDefault();
    const trimmed = newPresetName.trim();
    if (!trimmed) return;

    setSaving(true);
    const payload = {
      name: trimmed,
      category: "Custom",
      stiffness,
      damping,
      mass,
      velocity,
      accent: currentPreset?.accent || "#f59e0b",
    };

    try {
      if (apiOnline) {
        const res = await fetch(`${API_BASE}/api/presets`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const created = await res.json();
          setPresets((prev) => [...prev, created]);
          setSelectedPresetId(created.id);
          setNewPresetName("");
          setSaving(false);
          return;
        }
      }
    } catch {
      // Fallback to local state
    }

    const localItem = {
      ...payload,
      id: `local-${Date.now()}`,
      description: "Saved locally in SpringLab Studio.",
      builtin: false,
    };
    setPresets((prev) => [...prev, localItem]);
    setSelectedPresetId(localItem.id);
    setNewPresetName("");
    setSaving(false);
  };

  const handleDeletePreset = async (id) => {
    if (apiOnline && !id.startsWith("local-")) {
      try {
        await fetch(`${API_BASE}/api/presets/${id}`, { method: "DELETE" });
      } catch {
        // ignore
      }
    }
    setPresets((prev) => prev.filter((p) => p.id !== id));
    if (selectedPresetId === id) {
      selectPreset(BUILTIN_PRESETS[0]);
    }
  };

  const regimeColor =
    simulation.metrics.regime === "Underdamped"
      ? "text-amber-300 border-amber-500/30 bg-amber-500/10"
      : simulation.metrics.regime === "Critically Damped"
      ? "text-emerald-300 border-emerald-500/30 bg-emerald-500/10"
      : "text-sky-300 border-sky-500/30 bg-sky-500/10";

  // SVG circular gauge for Damping Ratio (zeta)
  const zetaNorm = Math.min(1, simulation.metrics.zeta / 1.5);
  const dashOffset = 113.1 * (1 - zetaNorm);

  return (
    <div className="min-h-screen bg-obsidian text-zinc-100">
      {/* Top Swiss Architectural Header */}
      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-obsidian/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400">
              <Zap className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-zinc-50">
                  SpringLab
                </h1>
                <span className="rounded-md border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                  JS · RK4 · CSS linear()
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Interactive Spring Physics &amp; Micro-Interaction Motion Studio
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] ${regimeColor}`}
            >
              <Activity className="h-3 w-3" />
              {simulation.metrics.regime} (ζ = {simulation.metrics.zeta})
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] ${
                apiOnline
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-zinc-800 bg-zinc-900 text-zinc-400"
              }`}
            >
              <Cpu className="h-3 w-3" />
              {apiOnline ? "FastAPI Connected" : "Local RK4 Engine"}
            </span>

            <button
              type="button"
              onClick={() => setPreviewReduced((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                previewReduced
                  ? "border-rose-500/40 bg-rose-500/15 text-rose-300"
                  : "border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700"
              }`}
            >
              {previewReduced ? "Reduced Motion: ON" : "Reduced Motion: OFF"}
            </button>
          </div>
        </div>
      </header>

      {/* Main Bento Grid Workbench */}
      <main className="mx-auto grid max-w-[1440px] grid-cols-1 gap-4 p-5 lg:grid-cols-12">
        {/* Left Control Rail (4 cols) */}
        <section className="space-y-4 lg:col-span-4">
          {/* Presets Bento Cell */}
          <div className="rounded-2xl border border-zinc-800/90 bg-surface p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-400" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Motion Presets
                </h2>
              </div>
              <span className="font-mono text-[11px] text-zinc-500">
                {presets.length} curves
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {presets.map((preset) => {
                const active = preset.id === selectedPresetId;
                return (
                  <div
                    key={preset.id}
                    onClick={() => selectPreset(preset)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && selectPreset(preset)}
                    className={`group relative cursor-pointer rounded-xl border p-2.5 text-left transition-all ${
                      active
                        ? "border-amber-500/50 bg-amber-500/10"
                        : "border-zinc-800/80 bg-[#0b0d13] hover:border-zinc-700"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate text-xs font-semibold text-zinc-100">
                        {preset.name}
                      </span>
                      {!preset.builtin && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeletePreset(preset.id);
                          }}
                          className="text-zinc-500 hover:text-rose-400"
                          title="Delete custom preset"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                    <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-zinc-400">
                      <span>{preset.category}</span>
                      <span>k:{preset.stiffness}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Save Custom Preset */}
            <form onSubmit={handleSavePreset} className="mt-3 flex gap-2">
              <input
                type="text"
                value={newPresetName}
                onChange={(e) => setNewPresetName(e.target.value)}
                placeholder="Save current curve as..."
                className="w-full rounded-lg border border-zinc-800 bg-[#090b10] px-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-amber-500/50 focus:outline-none"
              />
              <button
                type="submit"
                disabled={saving || !newPresetName.trim()}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-amber-500/50 disabled:opacity-40"
              >
                <BookmarkPlus className="h-3.5 w-3.5 text-amber-400" />
                Save
              </button>
            </form>
          </div>

          {/* Physics Tuners Bento Cell */}
          <div className="rounded-2xl border border-zinc-800/90 bg-surface p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="h-4 w-4 text-sky-400" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Spring Parameters
                </h2>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={snapCriticalDamping}
                  className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300 hover:bg-emerald-500/20"
                  title="Snap damping to critical threshold (ζ = 1.0)"
                >
                  Snap ζ=1.0
                </button>
                <button
                  type="button"
                  onClick={() => selectPreset(currentPreset)}
                  className="rounded-md border border-zinc-800 bg-zinc-900 p-1 text-zinc-400 hover:text-zinc-200"
                  title="Reset to preset defaults"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {/* Stiffness */}
              <div>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="text-zinc-300">Stiffness (k)</span>
                  <span className="font-mono text-amber-300">{stiffness} N/m</span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={800}
                  step={5}
                  value={stiffness}
                  onChange={(e) => setStiffness(Number(e.target.value))}
                  className="spring-slider w-full"
                />
              </div>

              {/* Damping */}
              <div>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="text-zinc-300">Damping (c)</span>
                  <span className="font-mono text-emerald-300">{damping} N·s/m</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={80}
                  step={1}
                  value={damping}
                  onChange={(e) => setDamping(Number(e.target.value))}
                  className="spring-slider w-full"
                />
              </div>

              {/* Mass */}
              <div>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="text-zinc-300">Mass (m)</span>
                  <span className="font-mono text-sky-300">{mass.toFixed(1)} kg</span>
                </div>
                <input
                  type="range"
                  min={0.3}
                  max={4.0}
                  step={0.1}
                  value={mass}
                  onChange={(e) => setMass(Number(e.target.value))}
                  className="spring-slider w-full"
                />
              </div>

              {/* Initial Velocity */}
              <div>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="text-zinc-300">Initial Velocity (v₀)</span>
                  <span className="font-mono text-purple-300">{velocity.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={-6}
                  max={10}
                  step={0.5}
                  value={velocity}
                  onChange={(e) => setVelocity(Number(e.target.value))}
                  className="spring-slider w-full"
                />
              </div>
            </div>
          </div>

          {/* Telemetry & Circular Damping Gauge Bento Cell */}
          <div className="rounded-2xl border border-zinc-800/90 bg-surface p-4">
            <div className="mb-3 flex items-center gap-2">
              <Gauge className="h-4 w-4 text-emerald-400" />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Physics Telemetry
              </h2>
            </div>

            <div className="grid grid-cols-3 items-center gap-3">
              {/* Circular SVG Gauge */}
              <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-800/80 bg-[#0b0d13] p-2.5">
                <svg className="h-14 w-14 -rotate-90" viewBox="0 0 44 44">
                  <circle
                    cx="22"
                    cy="22"
                    r="18"
                    fill="none"
                    stroke="#27272a"
                    strokeWidth="4"
                  />
                  <circle
                    cx="22"
                    cy="22"
                    r="18"
                    fill="none"
                    stroke={currentPreset?.accent || "#f59e0b"}
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray="113.1"
                    strokeDashoffset={dashOffset}
                  />
                </svg>
                <span className="mt-1 font-mono text-xs font-semibold text-zinc-100">
                  ζ {simulation.metrics.zeta}
                </span>
                <span className="text-[10px] text-zinc-500">Damping Ratio</span>
              </div>

              <div className="col-span-2 grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-zinc-800/80 bg-[#0b0d13] p-2.5">
                  <div className="text-[10px] text-zinc-500">Settle Time</div>
                  <div className="font-mono text-sm font-bold text-zinc-100">
                    {simulation.metrics.settleMs}ms
                  </div>
                </div>
                <div className="rounded-xl border border-zinc-800/80 bg-[#0b0d13] p-2.5">
                  <div className="text-[10px] text-zinc-500">Overshoot</div>
                  <div className="font-mono text-sm font-bold text-amber-300">
                    +{simulation.metrics.overshootPct}%
                  </div>
                </div>
                <div className="rounded-xl border border-zinc-800/80 bg-[#0b0d13] p-2.5">
                  <div className="text-[10px] text-zinc-500">Natural Freq</div>
                  <div className="font-mono text-sm font-bold text-sky-300">
                    {simulation.metrics.omega0} rad/s
                  </div>
                </div>
                <div className="rounded-xl border border-zinc-800/80 bg-[#0b0d13] p-2.5">
                  <div className="text-[10px] text-zinc-500">Bounces</div>
                  <div className="font-mono text-sm font-bold text-emerald-300">
                    {simulation.metrics.bounces}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right Interactive Studio & Codegen (8 cols) */}
        <section className="space-y-4 lg:col-span-8">
          {/* Interactive Playgrounds Bento */}
          <div className="rounded-2xl border border-zinc-800/90 bg-surface p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {PLAYGROUNDS.map((pg, idx) => (
                  <button
                    key={pg.id}
                    type="button"
                    onClick={() => setActivePlayground(pg.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      activePlayground === pg.id
                        ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                        : "border-zinc-800 bg-[#0b0d13] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                    }`}
                  >
                    <span className="mr-1.5 font-mono text-[10px] opacity-60">
                      {idx + 1}
                    </span>
                    {pg.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-zinc-500">
                {PLAYGROUNDS.find((p) => p.id === activePlayground)?.hint}
              </span>
            </div>

            <MotionPlaygrounds
              activePlayground={activePlayground}
              linearEasing={linearEasing}
              settleMs={simulation.metrics.settleMs}
              accent={currentPreset?.accent || "#f59e0b"}
              reducedMotion={previewReduced}
            />
          </div>

          {/* Curve Telemetry + Race Track Row */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <div className="rounded-2xl border border-zinc-800/90 bg-surface p-4">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Phase &amp; Displacement Curve
                </h2>
                <button
                  type="button"
                  onClick={() => setShowVelocity((v) => !v)}
                  className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-[10px] text-zinc-400 hover:text-zinc-200"
                >
                  {showVelocity ? "Hide v(t)" : "Show v(t)"}
                </button>
              </div>
              <SpringCurveChart
                simulation={simulation}
                accent={currentPreset?.accent || "#f59e0b"}
                showVelocity={showVelocity}
              />
            </div>

            <div className="rounded-2xl border border-zinc-800/90 bg-surface p-4">
              <EasingRaceTrack
                raceActive={raceActive}
                onTriggerRace={() => setRaceActive((v) => !v)}
                linearEasing={linearEasing}
                settleMs={simulation.metrics.settleMs}
                accent={currentPreset?.accent || "#f59e0b"}
              />
            </div>
          </div>

          {/* Codegen & Export Bento */}
          <div className="rounded-2xl border border-zinc-800/90 bg-surface p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Production Code Export
              </h2>
              <span className="font-mono text-[11px] text-zinc-500">
                {currentPreset?.name || "Custom"} · {simulation.metrics.settleMs}ms
              </span>
            </div>
            <CodeExportPanel
              simulation={simulation}
              presetName={currentPreset?.name || "Custom"}
              includeReducedMotion={includeReducedMotion}
              onToggleReducedMotion={() => setIncludeReducedMotion((v) => !v)}
            />
          </div>
        </section>
      </main>
    </div>
  );
}
