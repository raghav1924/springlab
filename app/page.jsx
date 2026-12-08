"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  BookmarkPlus,
  Code2,
  Cpu,
  Gauge,
  Github,
  Layers,
  Moon,
  Play,
  RotateCcw,
  Sliders,
  Sparkles,
  Sun,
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

const NAV_TABS = [
  { id: "studio", label: "Studio", icon: Sparkles },
  { id: "playgrounds", label: "Playgrounds", icon: Layers },
  { id: "telemetry", label: "Race & Curve", icon: Activity },
  { id: "export", label: "Code Export", icon: Code2 },
];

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

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add("dark");
    else root.classList.remove("dark");
  }, [darkMode]);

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
      accent: currentPreset?.accent || "#C7F241",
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

  // Segmented 8-block damping meter (like My Organization's Operations block bar)
  const filledBlocks = Math.max(
    1,
    Math.min(8, Math.round((simulation.metrics.zeta / 1.2) * 8))
  );

  return (
    <div className="min-h-screen bg-[#F5F6F4] text-[#111214] transition-colors dark:bg-[#0B0C0E] dark:text-zinc-100">
      {/* Modern SaaS Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-[#F5F6F4]/85 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-[#0B0C0E]/85">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#111214] text-[#C7F241] shadow-sm dark:bg-[#C7F241] dark:text-[#111214]">
              <Zap className="h-4 w-4 fill-current" />
            </div>
            <span className="text-base font-bold tracking-tight">SpringLab</span>
            <span className="hidden rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-[10px] font-medium text-slate-600 sm:inline-block dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
              v1.0 · JS
            </span>
          </div>

          {/* Centered Pill Nav */}
          <nav className="hidden items-center gap-1 rounded-full border border-slate-200/80 bg-white p-1 shadow-sm md:flex dark:border-zinc-800 dark:bg-[#13151A]">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeNav === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveNav(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? "bg-[#111214] text-white shadow-sm dark:bg-[#C7F241] dark:text-[#111214]"
                      : "text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Right Utility Pills */}
          <div className="flex items-center gap-2">
            <span
              className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] font-medium sm:inline-flex ${
                apiOnline
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                  : "border-slate-200 bg-white text-slate-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
              }`}
            >
              <Cpu className="h-3.5 w-3.5" />
              {apiOnline ? "FastAPI Live" : "Local RK4"}
            </span>

            <button
              type="button"
              onClick={() => setPreviewReduced((v) => !v)}
              className={`hidden rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors lg:inline-flex ${
                previewReduced
                  ? "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-zinc-800 dark:bg-[#13151A] dark:text-zinc-300"
              }`}
            >
              {previewReduced ? "Reduced: ON" : "Reduced: OFF"}
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((v) => !v)}
              aria-label="Toggle Light/Dark theme"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-100 dark:border-zinc-800 dark:bg-[#13151A] dark:text-[#C7F241] dark:hover:bg-zinc-800"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace with Slim Left Icon Rail */}
      <div className="mx-auto flex max-w-[1440px] gap-5 px-5 py-6">
        {/* Slim Vertical Icon Rail (Inspired by Orvion / My Organization) */}
        <aside className="hidden w-14 shrink-0 flex-col items-center justify-between rounded-3xl bg-[#111214] py-4 text-zinc-400 shadow-lg lg:flex dark:border dark:border-zinc-800 dark:bg-[#13151A]">
          <div className="flex flex-col items-center gap-3">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeNav === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveNav(tab.id)}
                  title={tab.label}
                  className={`flex h-10 w-10 items-center justify-center rounded-2xl transition-all ${
                    active
                      ? "bg-[#C7F241] text-[#111214] shadow-md"
                      : "hover:bg-zinc-800 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </button>
              );
            })}
          </div>

          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={snapCriticalDamping}
              title="Snap Critical Damping (ζ = 1.0)"
              className="flex h-10 w-10 items-center justify-center rounded-2xl border border-zinc-800 text-xs font-mono font-bold text-[#C7F241] hover:bg-zinc-800"
            >
              ζ1
            </button>
            <button
              type="button"
              onClick={() => setRaceActive((v) => !v)}
              title="Run Easing Race (Space)"
              className="flex h-10 w-10 items-center justify-center rounded-2xl bg-zinc-800/80 text-white hover:bg-zinc-700"
            >
              <Play className="h-4 w-4 fill-current" />
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="min-w-0 flex-1 space-y-5">
          {/* Editorial Title & Top Summary Row */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                Motion Studio · {currentPreset?.category || "Custom"}
              </div>
              <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-[#111214] sm:text-3xl dark:text-white">
                Spring Physics Performance
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm dark:border-zinc-800 dark:bg-[#13151A] dark:text-zinc-200">
                <Activity className="h-3.5 w-3.5 text-emerald-500" />
                {simulation.metrics.regime}
              </span>
              <button
                type="button"
                onClick={snapCriticalDamping}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#C7F241] px-4 py-1.5 text-xs font-bold text-[#111214] shadow-sm transition-transform hover:scale-[1.02]"
              >
                Snap Critical ζ=1.0
              </button>
            </div>
          </div>

          {/* Top 3 KPI Bento Row (Inspired by My Organization & Orvion) */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Segmented Block Telemetry Card */}
            <div className="rounded-3xl border border-slate-200/80 bg-[#EEF2FF]/70 p-5 dark:border-zinc-800 dark:bg-[#13151A]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  <Gauge className="h-4 w-4 text-indigo-600 dark:text-[#C7F241]" />
                  Damping Ratio
                </div>
                <span className="rounded-full bg-[#111214] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white dark:bg-[#C7F241] dark:text-[#111214]">
                  {simulation.metrics.regime}
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-bold tracking-tight text-[#111214] dark:text-white">
                  {simulation.metrics.zeta}
                </span>
                <span className="font-mono text-xs text-slate-500 dark:text-zinc-400">
                  / 1.000 ζ
                </span>
              </div>
              {/* 8-block discrete meter */}
              <div className="mt-4 grid grid-cols-8 gap-1.5">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-6 rounded-md transition-colors ${
                      idx < filledBlocks
                        ? "bg-indigo-500 dark:bg-[#C7F241]"
                        : "border border-dashed border-indigo-300/70 bg-white/50 dark:border-zinc-700 dark:bg-zinc-900"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Settle & Overshoot Card */}
            <div className="rounded-3xl border border-slate-200/80 bg-[#ECFDF5]/70 p-5 dark:border-zinc-800 dark:bg-[#13151A]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Settle Time &amp; Overshoot
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 shadow-sm dark:bg-zinc-900 dark:text-emerald-400">
                  {simulation.metrics.bounces} bounces
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-3xl font-bold tracking-tight text-[#111214] dark:text-white">
                  {simulation.metrics.settleMs}ms
                </span>
                <span className="rounded-full bg-[#C7F241] px-2 py-0.5 font-mono text-xs font-bold text-[#111214]">
                  +{simulation.metrics.overshootPct}%
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs text-slate-600 dark:text-zinc-400">
                <span>Natural Freq ω₀</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-zinc-100">
                  {simulation.metrics.omega0} rad/s
                </span>
              </div>
            </div>

            {/* High-Contrast Dark Callout Card (like My Organization's dark upgrade card) */}
            <div className="flex flex-col justify-between rounded-3xl bg-[#111214] p-5 text-white shadow-md dark:border dark:border-zinc-800 dark:bg-[#181B22]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-bold leading-snug">
                    Zero-JS CSS linear() Ready
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">
                    Quantized into 28 stops with reduced-motion guard.
                  </p>
                </div>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#C7F241] text-[#111214]">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveNav("export")}
                className="mt-4 w-full rounded-full bg-white py-2 text-xs font-bold text-[#111214] transition-colors hover:bg-[#C7F241]"
              >
                Jump to Code Export
              </button>
            </div>
          </div>

          {/* Main Studio Bento Grid */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            {/* Left Column: Presets + Parameters (4 cols) */}
            <div className="space-y-5 xl:col-span-4">
              {/* Motion Presets */}
              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-[#13151A]">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-slate-900 dark:text-[#C7F241]" />
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      Motion Presets
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-slate-400">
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
                        className={`group relative cursor-pointer rounded-2xl border p-3 transition-all ${
                          active
                            ? "border-[#111214] bg-[#111214] text-white shadow-md dark:border-[#C7F241] dark:bg-[#C7F241] dark:text-[#111214]"
                            : "border-slate-200/80 bg-[#F9FAF8] text-slate-900 hover:border-slate-300 dark:border-zinc-800 dark:bg-[#0E1014] dark:text-zinc-100"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="truncate text-xs font-bold">{preset.name}</span>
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
                              ? "text-zinc-300 dark:text-zinc-800"
                              : "text-slate-500 dark:text-zinc-400"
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
                    className="w-full rounded-full border border-slate-200 bg-[#F9FAF8] px-3.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#111214] focus:outline-none dark:border-zinc-800 dark:bg-[#0E1014] dark:text-zinc-100 dark:focus:border-[#C7F241]"
                  />
                  <button
                    type="submit"
                    disabled={saving || !newPresetName.trim()}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#111214] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-40 dark:bg-[#C7F241] dark:text-[#111214]"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" />
                    Save
                  </button>
                </form>
              </div>

              {/* Spring Parameters */}
              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-[#13151A]">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sliders className="h-4 w-4 text-slate-900 dark:text-[#C7F241]" />
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      Spring Parameters
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectPreset(currentPreset)}
                    className="rounded-full border border-slate-200 bg-[#F9FAF8] p-1.5 text-slate-500 hover:text-slate-900 dark:border-zinc-800 dark:bg-[#0E1014] dark:text-zinc-400 dark:hover:text-white"
                    title="Reset parameters"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="mb-1.5 flex justify-between text-xs">
                      <span className="font-medium text-slate-600 dark:text-zinc-300">Stiffness (k)</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-[#C7F241]">{stiffness} N/m</span>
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
                      <span className="font-medium text-slate-600 dark:text-zinc-300">Damping (c)</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-emerald-400">{damping} N·s/m</span>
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
                      <span className="font-medium text-slate-600 dark:text-zinc-300">Mass (m)</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-sky-400">{mass.toFixed(1)} kg</span>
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
                      <span className="font-medium text-slate-600 dark:text-zinc-300">Initial Velocity (v₀)</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-indigo-400">{velocity.toFixed(1)}</span>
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

            {/* Right Column: Playgrounds + Curve/Race + Export (8 cols) */}
            <div className="space-y-5 xl:col-span-8">
              {/* Interactive Playgrounds */}
              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-[#13151A]">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {PLAYGROUNDS.map((pg, idx) => (
                      <button
                        key={pg.id}
                        type="button"
                        onClick={() => setActivePlayground(pg.id)}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                          activePlayground === pg.id
                            ? "bg-[#111214] text-white shadow-sm dark:bg-[#C7F241] dark:text-[#111214]"
                            : "bg-[#F5F6F4] text-slate-600 hover:bg-slate-200/70 dark:bg-[#0E1014] dark:text-zinc-400 dark:hover:text-zinc-100"
                        }`}
                      >
                        <span className="mr-1 font-mono text-[10px] opacity-60">{idx + 1}</span>
                        {pg.label}
                      </button>
                    ))}
                  </div>
                  <span className="text-xs text-slate-400">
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

              {/* Phase Curve & Race Row */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-[#13151A]">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      Phase &amp; Displacement Curve
                    </h2>
                    <button
                      type="button"
                      onClick={() => setShowVelocity((v) => !v)}
                      className="rounded-full border border-slate-200 bg-[#F9FAF8] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 hover:bg-slate-100 dark:border-zinc-800 dark:bg-[#0E1014] dark:text-zinc-400"
                    >
                      {showVelocity ? "Hide v(t)" : "Show v(t)"}
                    </button>
                  </div>
                  <SpringCurveChart simulation={simulation} showVelocity={showVelocity} />
                </div>

                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-[#13151A]">
                  <EasingRaceTrack
                    raceActive={raceActive}
                    onTriggerRace={() => setRaceActive((v) => !v)}
                    linearEasing={linearEasing}
                    settleMs={simulation.metrics.settleMs}
                  />
                </div>
              </div>

              {/* Code Export */}
              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-[#13151A]">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    Production Code Export
                  </h2>
                  <span className="rounded-full bg-[#F5F6F4] px-3 py-0.5 font-mono text-[11px] font-medium text-slate-600 dark:bg-[#0E1014] dark:text-zinc-400">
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
        </div>
      </div>

      {/* Modern Editorial Footer with Oversized Animated Brand Wordmark */}
      <footer className="mt-10 border-t border-slate-200/80 bg-white pt-12 pb-4 dark:border-zinc-800/80 dark:bg-[#0E1014]">
        <div className="mx-auto max-w-[1440px] px-5">
          <div className="grid grid-cols-1 gap-8 pb-10 md:grid-cols-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#111214] text-[#C7F241] dark:bg-[#C7F241] dark:text-[#111214]">
                  <Zap className="h-4 w-4 fill-current" />
                </div>
                <span className="text-base font-bold tracking-tight">SpringLab</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-500 dark:text-zinc-400">
                Production-grade RK4 spring physics &amp; CSS <code className="font-mono">linear()</code> studio for modern frontend teams.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Physics Engine
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-slate-500 dark:text-zinc-400">
                <li>RK4 Damped Harmonic Solver</li>
                <li>CSS linear() 28-Stop Quantizer</li>
                <li>Critical Damping Snap (ζ = 1.0)</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Export Targets
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-slate-500 dark:text-zinc-400">
                <li>Zero-JS CSS linear()</li>
                <li>Framer Motion React JSX</li>
                <li>Tailwind v4 @theme &amp; WAAPI</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Open Source
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-slate-500 dark:text-zinc-400">
                <li>
                  <a
                    href="https://github.com/raghav1924/springlab"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-[#C7F241]"
                  >
                    <Github className="h-3.5 w-3.5" />
                    raghav1924/springlab
                  </a>
                </li>
                <li>MIT License · Built by Jatin Sharma</li>
              </ul>
            </div>
          </div>

          {/* Giant Animated Brand Wordmark */}
          <div className="overflow-hidden border-t border-slate-200/70 pt-6 dark:border-zinc-800/80">
            <div className="wordmark-animated select-none text-center text-[13vw] font-black leading-[0.85] tracking-tighter sm:text-[11.5vw]">
              SPRINGLAB
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
