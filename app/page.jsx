"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BookmarkPlus,
  Code2,
  Github,
  Layers,
  Mail,
  Moon,
  RotateCcw,
  Sliders,
  Sparkles,
  Sun,
  Trash2,
} from "lucide-react";
import { BUILTIN_PRESETS, PLAYGROUNDS } from "@/lib/presets";
import { buildCssLinearEasing, simulateSpring } from "@/lib/springPhysics";
import SpringCurveChart from "@/components/SpringCurveChart";
import MotionPlaygrounds from "@/components/MotionPlaygrounds";
import EasingRaceTrack from "@/components/EasingRaceTrack";
import CodeExportPanel from "@/components/CodeExportPanel";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8081";

const NAV_ITEMS = [
  { id: "studio", label: "Studio" },
  { id: "playgrounds", label: "Playgrounds" },
  { id: "charts", label: "Area Chart" },
  { id: "export", label: "Export" },
];

function SpringLabLogo({ className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M3 16C5.5 16 6.2 6 8.8 6C11.4 6 11.8 18 14.4 18C16.8 18 17.4 10 19.8 10C20.9 10 21.5 12 22 12"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="21" cy="12" r="1.8" fill="#2563eb" />
    </svg>
  );
}

export default function SpringLabPage() {
  const [darkMode, setDarkMode] = useState(false);
  const [activeNav, setActiveNav] = useState("studio");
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

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add("dark");
    else root.classList.remove("dark");
  }, [darkMode]);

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
      accent: "#2563eb",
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
      // fallback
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

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-950 transition-colors dark:bg-[#09090B] dark:text-zinc-50">
      {/* Planes-inspired Centered Floating Pill Navbar */}
      <div className="sticky top-0 z-40 flex justify-center px-4 pt-4 pb-2">
        <header className="flex w-full max-w-4xl items-center justify-between gap-4 rounded-full border border-zinc-200/90 bg-white/90 px-4 py-2 shadow-[0_4px_24px_rgba(0,0,0,0.04)] backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/90">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-950 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white">
              <SpringLabLogo className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight">SpringLab</span>
          </div>

          <nav className="hidden items-center gap-1 sm:flex">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  activeNav === item.id
                    ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                    : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400"
              title="Backend telemetry status"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  apiOnline ? "bg-emerald-500" : "bg-zinc-400"
                }`}
              />
              {apiOnline ? "FastAPI" : "Local"}
            </span>

            <button
              type="button"
              onClick={() => setDarkMode((v) => !v)}
              aria-label="Toggle theme"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </header>
      </div>

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* Clean Editorial Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/80 pb-5 dark:border-zinc-800">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              RK4 Damped Harmonic Oscillator · JavaScript
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
              Spring Physics &amp; Micro-Interaction Studio
            </h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Tune stiffness, damping, and mass in real time. Synthesize zero-JS CSS{" "}
              <code className="font-mono text-xs text-zinc-800 dark:text-zinc-200">linear()</code>{" "}
              curves and export production code.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewReduced((v) => !v)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                previewReduced
                  ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                  : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              }`}
            >
              {previewReduced ? "Reduced Motion: ON" : "Reduced Motion: OFF"}
            </button>
            <button
              type="button"
              onClick={snapCriticalDamping}
              className="rounded-lg bg-zinc-950 px-3.5 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
            >
              Snap Critical (ζ = 1.0)
            </button>
          </div>
        </div>

        {/* shadcn/ui 4-Column KPI Strip */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>Settle Time</span>
              <Activity className="h-3.5 w-3.5 text-blue-600" />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
              {simulation.metrics.settleMs}ms
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              Within ±0.2% equilibrium
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>Peak Overshoot</span>
              <span className="rounded bg-blue-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                {simulation.metrics.bounces} bounces
              </span>
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
              +{simulation.metrics.overshootPct}%
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              Peak displacement above 1.0
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>Damping Ratio (ζ)</span>
              <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                {simulation.metrics.regime}
              </span>
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
              {simulation.metrics.zeta}
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              ζ = 1.0 is critically damped
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>Natural Freq (ω₀)</span>
              <Code2 className="h-3.5 w-3.5 text-zinc-400" />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
              {simulation.metrics.omega0} <span className="text-sm font-normal text-zinc-400">rad/s</span>
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              √(stiffness / mass)
            </p>
          </div>
        </div>

        {/* Main Studio Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Controls (4 cols) */}
          <div className="space-y-6 lg:col-span-4">
            {/* Presets Card */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-blue-600" />
                  <h2 className="text-sm font-semibold">Motion Presets</h2>
                </div>
                <span className="font-mono text-xs text-zinc-400">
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
                      className={`group relative cursor-pointer rounded-lg border p-2.5 transition-all ${
                        active
                          ? "border-zinc-950 bg-zinc-950 text-white shadow-xs dark:border-white dark:bg-white dark:text-zinc-950"
                          : "border-zinc-200 bg-zinc-50/70 text-zinc-900 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-100"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-semibold">{preset.name}</span>
                        {!preset.builtin && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeletePreset(preset.id);
                            }}
                            className="opacity-70 hover:text-rose-500 hover:opacity-100"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                      <div
                        className={`mt-1 flex items-center justify-between font-mono text-[10px] ${
                          active
                            ? "text-zinc-300 dark:text-zinc-600"
                            : "text-zinc-500 dark:text-zinc-400"
                        }`}
                      >
                        <span className="truncate">{preset.category}</span>
                        <span>k:{preset.stiffness}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleSavePreset} className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newPresetName}
                  onChange={(e) => setNewPresetName(e.target.value)}
                  placeholder="Save custom preset..."
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500"
                />
                <button
                  type="submit"
                  disabled={saving || !newPresetName.trim()}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-900 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Save
                </button>
              </form>
            </div>

            {/* Spring Parameters Card */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
                  <h2 className="text-sm font-semibold">Spring Parameters</h2>
                </div>
                <button
                  type="button"
                  onClick={() => selectPreset(currentPreset)}
                  className="rounded-md border border-zinc-200 bg-zinc-50 p-1.5 text-zinc-500 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                  title="Reset parameters"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span className="font-medium text-zinc-600 dark:text-zinc-300">Stiffness (k)</span>
                    <span className="font-mono font-semibold text-zinc-950 dark:text-white">{stiffness} N/m</span>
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

                <div>
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span className="font-medium text-zinc-600 dark:text-zinc-300">Damping (c)</span>
                    <span className="font-mono font-semibold text-zinc-950 dark:text-white">{damping} N·s/m</span>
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

                <div>
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span className="font-medium text-zinc-600 dark:text-zinc-300">Mass (m)</span>
                    <span className="font-mono font-semibold text-zinc-950 dark:text-white">{mass.toFixed(1)} kg</span>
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

                <div>
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span className="font-medium text-zinc-600 dark:text-zinc-300">Initial Velocity (v₀)</span>
                    <span className="font-mono font-semibold text-zinc-950 dark:text-white">{velocity.toFixed(1)}</span>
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
          </div>

          {/* Right Workspace (8 cols) */}
          <div className="space-y-6 lg:col-span-8">
            {/* Interactive Playgrounds */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800/80">
                  {PLAYGROUNDS.map((pg, idx) => (
                    <button
                      key={pg.id}
                      type="button"
                      onClick={() => setActivePlayground(pg.id)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                        activePlayground === pg.id
                          ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-950 dark:text-white"
                          : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                      }`}
                    >
                      <span className="mr-1 font-mono text-[10px] opacity-50">{idx + 1}</span>
                      {pg.label}
                    </button>
                  ))}
                </div>
                <span className="text-xs text-zinc-400">
                  {PLAYGROUNDS.find((p) => p.id === activePlayground)?.hint}
                </span>
              </div>

              <MotionPlaygrounds
                activePlayground={activePlayground}
                linearEasing={linearEasing}
                settleMs={simulation.metrics.settleMs}
                reducedMotion={previewReduced}
              />
            </div>

            {/* Area Chart + Easing Race */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-semibold">Area &amp; Phase Curve</h2>
                  <button
                    type="button"
                    onClick={() => setShowVelocity((v) => !v)}
                    className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400"
                  >
                    {showVelocity ? "Hide v(t)" : "Show v(t)"}
                  </button>
                </div>
                <SpringCurveChart simulation={simulation} showVelocity={showVelocity} />
              </div>

              <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
                <EasingRaceTrack
                  raceActive={raceActive}
                  onTriggerRace={() => setRaceActive((v) => !v)}
                  linearEasing={linearEasing}
                  settleMs={simulation.metrics.settleMs}
                />
              </div>
            </div>

            {/* Production Code Export */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold">Production Code Export</h2>
                <span className="font-mono text-xs text-zinc-400">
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
          </div>
        </div>
      </main>

      {/* Planes-style Halftone / Metallic Giant Wordmark Footer */}
      <footer className="mt-14 border-t border-zinc-200 bg-white pt-14 dark:border-zinc-800 dark:bg-[#09090B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-8 pb-12 md:grid-cols-6">
            <div className="col-span-2 space-y-3">
              <div className="flex items-center gap-2">
                <SpringLabLogo className="h-5 w-5" />
                <span className="text-sm font-semibold tracking-tight">SpringLab</span>
              </div>
              <p className="max-w-xs text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                Interactive RK4 spring physics &amp; CSS{" "}
                <code className="font-mono text-zinc-700 dark:text-zinc-300">linear()</code>{" "}
                motion studio for modern React and Next.js teams.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">Studio</h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <li>Motion Presets</li>
                <li>RK4 Parameters</li>
                <li>Easing Race</li>
                <li>Area Chart</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">Playgrounds</h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <li>Magnetic Pill</li>
                <li>Tactile Switch</li>
                <li>Elastic Sheet</li>
                <li>3D Tilt Card</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">Export</h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <li>CSS linear()</li>
                <li>Framer Motion</li>
                <li>Tailwind v4</li>
                <li>WAAPI JS</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">Project</h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <li>FastAPI Backend</li>
                <li>Reduced-Motion</li>
                <li>MIT License</li>
                <li>Changelog</li>
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200/80 py-6 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            <span>© 2026 SpringLab. Built by Jatin Sharma.</span>
            <div className="flex items-center gap-4">
              <a
                href="https://github.com/raghav1924/springlab"
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-950 dark:hover:text-white"
                aria-label="GitHub"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href="https://jatinsh.netlify.app/"
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-950 dark:hover:text-white"
                aria-label="Contact"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Sculptural Metallic / Halftone Giant Wordmark (Planes style) */}
        <div className="relative w-full overflow-hidden pt-4">
          <svg
            viewBox="0 0 1200 185"
            className="block w-full select-none"
            aria-label="SPRINGLAB"
          >
            <defs>
              <linearGradient id="metallicLight" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#18181b" />
                <stop offset="18%" stopColor="#a1a1aa" />
                <stop offset="32%" stopColor="#09090b" />
                <stop offset="50%" stopColor="#e4e4e7" />
                <stop offset="68%" stopColor="#18181b" />
                <stop offset="85%" stopColor="#a1a1aa" />
                <stop offset="100%" stopColor="#09090b" />
              </linearGradient>
              <linearGradient id="metallicFade" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="white" stopOpacity="1" />
                <stop offset="72%" stopColor="white" stopOpacity="0.88" />
                <stop offset="100%" stopColor="white" stopOpacity="0.06" />
              </linearGradient>
              <mask id="wordmarkMask">
                <rect width="1200" height="185" fill="url(#metallicFade)" />
              </mask>
            </defs>
            <g mask="url(#wordmarkMask)">
              <text
                x="600"
                y="165"
                textAnchor="middle"
                fill="url(#metallicLight)"
                fontSize="188"
                fontWeight="900"
                letterSpacing="-8"
                fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
              >
                SPRINGLAB
              </text>
            </g>
          </svg>
        </div>
      </footer>
    </div>
  );
}
