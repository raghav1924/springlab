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
      <div className="flex h-64 flex-col items-center justify-center gap-4 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-6 bg-subtle-grid dark:border-zinc-800 dark:bg-zinc-950/60">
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
          }}
          className="inline-flex items-center gap-2.5 rounded-full bg-zinc-950 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-zinc-950/15 hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
        >
          <MousePointerClick className="h-4 w-4 text-blue-400 dark:text-blue-600" />
          <span>{pressed ? "Compressing Spring..." : "Click & Hold Pill"}</span>
          <span className="rounded-full bg-white/15 px-2 py-0.5 font-mono text-[11px] dark:bg-zinc-950/10">
            {settleMs}ms
          </span>
        </button>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Press and release to observe detent compression and physical spring rebound.
        </p>
      </div>
    );
  }

  if (activePlayground === "toggle") {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-4 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-6 bg-subtle-grid dark:border-zinc-800 dark:bg-zinc-950/60">
        <button
          type="button"
          role="switch"
          aria-checked={toggled}
          onClick={() => setToggled((v) => !v)}
          style={{ transition: transitionStyle }}
          className={`relative flex h-11 w-22 items-center rounded-full border p-1 shadow-inner ${
            toggled
              ? "border-blue-600 bg-blue-600"
              : "border-zinc-300 bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-800"
          }`}
        >
          <span
            style={{
              transition: transitionStyle,
              transform: toggled ? "translateX(44px) scale(1.02)" : "translateX(0px) scale(0.96)",
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-blue-600 shadow-md"
          >
            {toggled ? <Check className="h-4 w-4 stroke-[2.5]" /> : null}
          </span>
        </button>
        <div className="rounded-md border border-zinc-200 bg-white px-3 py-1 font-mono text-xs text-zinc-600 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          State: <span className="font-semibold text-zinc-950 dark:text-white">{toggled ? "ACTIVE" : "IDLE"}</span> ·
          Travel: <span className="font-semibold text-blue-600 dark:text-blue-400">44px</span>
        </div>
      </div>
    );
  }

  if (activePlayground === "drawer") {
    return (
      <div className="relative flex h-64 flex-col items-center justify-center overflow-hidden rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-6 bg-subtle-grid dark:border-zinc-800 dark:bg-zinc-950/60">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
        >
          <Layers className="h-4 w-4 text-blue-400 dark:text-blue-600" />
          Open Elastic Sheet
        </button>

        <div
          onClick={() => setDrawerOpen(false)}
          style={{ transition: "opacity 200ms ease" }}
          className={`absolute inset-0 bg-zinc-950/25 backdrop-blur-[2px] ${
            drawerOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
          }`}
        />

        <div
          style={{
            transition: transitionStyle,
            transform: drawerOpen ? "translateY(0%)" : "translateY(115%)",
          }}
          className="absolute inset-x-4 bottom-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                Elastic Sheet Surface
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            Driven by pure CSS <code className="font-mono font-medium text-blue-600 dark:text-blue-400">linear(...)</code> with{" "}
            {settleMs}ms physical settle.
          </p>
        </div>
      </div>
    );
  }

  if (activePlayground === "toast") {
    return (
      <div className="flex h-64 flex-col justify-between rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 bg-subtle-grid dark:border-zinc-800 dark:bg-zinc-950/60">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Notification Stack</span>
          <button
            type="button"
            onClick={addToast}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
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
              className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div>
                <div className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">{t.title}</div>
                <div className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">{t.sub}</div>
              </div>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
                className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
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
      <div className="flex h-64 items-center justify-center rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-6 bg-subtle-grid [perspective:900px] dark:border-zinc-800 dark:bg-zinc-950/60">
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
          className="w-72 cursor-crosshair rounded-xl border border-zinc-200 bg-white p-5 shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
              3D SPRING RETURN
            </span>
            <Sparkles className="h-4 w-4 text-zinc-400" />
          </div>
          <h4 className="mt-3 text-sm font-semibold text-zinc-950 dark:text-zinc-100">
            Hover &amp; Release Surface
          </h4>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Move cursor across card, then exit to watch the spring settle back to 0°.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-64 flex-col items-center justify-center gap-4 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-6 bg-subtle-grid dark:border-zinc-800 dark:bg-zinc-950/60">
      <div
        onClick={() => setCmdExpanded((v) => !v)}
        style={{
          transition: transitionStyle,
          width: cmdExpanded ? "340px" : "220px",
          height: cmdExpanded ? "130px" : "44px",
        }}
        className="cursor-pointer overflow-hidden rounded-xl border border-zinc-200 bg-white p-3 shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-900 dark:text-zinc-100">
            <Search className="h-3.5 w-3.5 text-zinc-400" />
            <span>{cmdExpanded ? "Search motion tokens..." : "Command Bar"}</span>
          </div>
          <span className="inline-flex items-center gap-0.5 rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
            <Command className="h-2.5 w-2.5" />K
          </span>
        </div>

        {cmdExpanded && (
          <div className="mt-3 space-y-1.5 border-t border-zinc-100 pt-2.5 text-xs text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
            <div className="flex justify-between rounded-md px-2 py-1 hover:bg-zinc-100 dark:hover:bg-zinc-800">
              <span>Export CSS linear()</span>
              <span className="font-mono font-medium text-blue-600 dark:text-blue-400">Enter</span>
            </div>
            <div className="flex justify-between rounded-md px-2 py-1 hover:bg-zinc-100 dark:hover:bg-zinc-800">
              <span>Run Easing Race</span>
              <span className="font-mono font-medium text-zinc-900 dark:text-zinc-200">Space</span>
            </div>
          </div>
        )}
      </div>
      <span className="text-xs text-zinc-500 dark:text-zinc-400">Click the bar to morph layout dimensions.</span>
    </div>
  );
}
