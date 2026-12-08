"use client";

import { useState } from "react";
import {
  Bell,
  Check,
  Command,
  Layers,
  MousePointerClick,
  Search,
  Sparkles,
  X,
} from "lucide-react";

export default function MotionPlaygrounds({
  activePlayground,
  linearEasing,
  settleMs,
  accent = "#f59e0b",
  reducedMotion = false,
}) {
  const [pressed, setPressed] = useState(false);
  const [toggled, setToggled] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState([
    { id: 1, title: "CSS linear() synthesized", sub: `${settleMs}ms settle` },
  ]);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [cmdExpanded, setCmdExpanded] = useState(false);

  const transitionStyle = reducedMotion
    ? "all 1ms linear"
    : `all ${settleMs}ms ${linearEasing}`;

  const addToast = () => {
    const id = Date.now();
    setToasts((prev) => [
      { id, title: "Spring impulse fired", sub: `${settleMs}ms physical settle` },
      ...prev.slice(0, 2),
    ]);
  };

  if (activePlayground === "button") {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-5 rounded-xl border border-zinc-800/80 bg-[#0b0d13] p-6 bg-swiss-grid">
        <button
          type="button"
          onMouseDown={() => setPressed(true)}
          onMouseUp={() => setPressed(false)}
          onMouseLeave={() => setPressed(false)}
          onClick={() => setToggled((v) => !v)}
          style={{
            transition: transitionStyle,
            transform: pressed
              ? "scale(0.92) translateY(2px)"
              : toggled
              ? "scale(1.04) translateY(-2px)"
              : "scale(1) translateY(0)",
            boxShadow: pressed
              ? "0 2px 8px rgba(0,0,0,0.6)"
              : `0 12px 32px -8px ${accent}55`,
          }}
          className="group relative inline-flex items-center gap-2.5 rounded-full border border-amber-400/30 bg-zinc-900 px-7 py-3.5 text-sm font-semibold text-zinc-100 hover:border-amber-400/60"
        >
          <MousePointerClick className="h-4 w-4 text-amber-400" />
          <span>{pressed ? "Compressing Spring..." : "Click & Hold Pill"}</span>
          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] text-amber-300">
            {settleMs}ms
          </span>
        </button>
        <p className="text-xs text-zinc-500">
          Press and release to observe detent compression and spring rebound.
        </p>
      </div>
    );
  }

  if (activePlayground === "toggle") {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-5 rounded-xl border border-zinc-800/80 bg-[#0b0d13] p-6 bg-swiss-grid">
        <button
          type="button"
          role="switch"
          aria-checked={toggled}
          onClick={() => setToggled((v) => !v)}
          style={{ transition: transitionStyle }}
          className={`relative flex h-12 w-24 items-center rounded-full border p-1.5 ${
            toggled
              ? "border-emerald-400/40 bg-emerald-500/20"
              : "border-zinc-700 bg-zinc-900"
          }`}
        >
          <span
            style={{
              transition: transitionStyle,
              transform: toggled ? "translateX(48px) scale(1.05)" : "translateX(0px) scale(0.95)",
              backgroundColor: toggled ? "#10b981" : "#71717a",
            }}
            className="flex h-9 w-9 items-center justify-center rounded-full text-zinc-950 shadow-lg"
          >
            {toggled ? <Check className="h-4 w-4 stroke-[2.5]" /> : null}
          </span>
        </button>
        <div className="font-mono text-xs text-zinc-400">
          State: <span className="text-zinc-100">{toggled ? "ACTIVE" : "IDLE"}</span> ·
          Travel: <span className="text-emerald-400">48px</span>
        </div>
      </div>
    );
  }

  if (activePlayground === "drawer") {
    return (
      <div className="relative flex h-64 flex-col items-center justify-center overflow-hidden rounded-xl border border-zinc-800/80 bg-[#0b0d13] p-6 bg-swiss-grid">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-100 hover:border-zinc-500"
        >
          <Layers className="h-4 w-4 text-sky-400" />
          Open Elastic Sheet
        </button>

        {/* Backdrop */}
        <div
          onClick={() => setDrawerOpen(false)}
          style={{ transition: "opacity 220ms ease" }}
          className={`absolute inset-0 bg-black/60 backdrop-blur-[2px] ${
            drawerOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
          }`}
        />

        {/* Sheet */}
        <div
          style={{
            transition: transitionStyle,
            transform: drawerOpen ? "translateY(0%)" : "translateY(115%)",
          }}
          className="absolute inset-x-4 bottom-3 rounded-xl border border-zinc-700/80 bg-zinc-900/95 p-4 shadow-2xl"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <span className="text-sm font-semibold text-zinc-100">
                Elastic Sheet Surface
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-md p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1.5 text-xs text-zinc-400">
            Driven by pure CSS <code className="text-amber-300">linear(...)</code> with{" "}
            {settleMs}ms physical settle.
          </p>
        </div>
      </div>
    );
  }

  if (activePlayground === "toast") {
    return (
      <div className="flex h-64 flex-col justify-between rounded-xl border border-zinc-800/80 bg-[#0b0d13] p-4 bg-swiss-grid">
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-400">Notification Stack</span>
          <button
            type="button"
            onClick={addToast}
            className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/20"
          >
            <Bell className="h-3.5 w-3.5" />
            Trigger Toast
          </button>
        </div>

        <div className="space-y-2">
          {toasts.map((t, idx) => (
            <div
              key={t.id}
              style={{
                transition: transitionStyle,
                transform: `translateY(${idx * 2}px) scale(${1 - idx * 0.04})`,
                opacity: 1 - idx * 0.22,
              }}
              className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/90 px-3.5 py-2.5 shadow-lg"
            >
              <div>
                <div className="text-xs font-medium text-zinc-100">{t.title}</div>
                <div className="font-mono text-[10px] text-zinc-400">{t.sub}</div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setToasts((prev) => prev.filter((item) => item.id !== t.id))
                }
                className="text-zinc-500 hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activePlayground === "tilt") {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-zinc-800/80 bg-[#0b0d13] p-6 bg-swiss-grid [perspective:900px]">
        <div
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width - 0.5;
            const py = (e.clientY - rect.top) / rect.height - 0.5;
            setTilt({ rx: -py * 22, ry: px * 22 });
          }}
          onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
          style={{
            transition: tilt.rx === 0 && tilt.ry === 0 ? transitionStyle : "transform 80ms linear",
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
          className="w-72 cursor-crosshair rounded-xl border border-zinc-700/80 bg-gradient-to-br from-zinc-900 to-zinc-950 p-5 shadow-2xl"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-md bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] text-sky-300">
              3D SPRING RETURN
            </span>
            <Sparkles className="h-4 w-4 text-amber-400" />
          </div>
          <h4 className="mt-3 text-sm font-semibold text-zinc-100">
            Hover & Release Surface
          </h4>
          <p className="mt-1 text-xs text-zinc-400">
            Move cursor across card, then exit to watch the spring settle back to 0°.
          </p>
        </div>
      </div>
    );
  }

  // Morphing Command Bar
  return (
    <div className="flex h-64 flex-col items-center justify-center gap-4 rounded-xl border border-zinc-800/80 bg-[#0b0d13] p-6 bg-swiss-grid">
      <div
        onClick={() => setCmdExpanded((v) => !v)}
        style={{
          transition: transitionStyle,
          width: cmdExpanded ? "340px" : "210px",
          height: cmdExpanded ? "128px" : "46px",
        }}
        className="cursor-pointer overflow-hidden rounded-2xl border border-zinc-700/80 bg-zinc-900/95 p-3 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-200">
            <Search className="h-3.5 w-3.5 text-amber-400" />
            <span>{cmdExpanded ? "Search motion tokens..." : "Command Bar"}</span>
          </div>
          <span className="inline-flex items-center gap-0.5 rounded border border-zinc-700 bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
            <Command className="h-2.5 w-2.5" />K
          </span>
        </div>

        {cmdExpanded && (
          <div className="mt-3 space-y-1.5 border-t border-zinc-800 pt-2.5 text-xs text-zinc-400">
            <div className="flex justify-between rounded px-1.5 py-1 hover:bg-zinc-800/60">
              <span>Export CSS linear()</span>
              <span className="font-mono text-amber-400">Enter</span>
            </div>
            <div className="flex justify-between rounded px-1.5 py-1 hover:bg-zinc-800/60">
              <span>Run Easing Race</span>
              <span className="font-mono text-sky-400">Space</span>
            </div>
          </div>
        )}
      </div>
      <span className="text-xs text-zinc-500">Click the bar to morph layout dimensions.</span>
    </div>
  );
}
