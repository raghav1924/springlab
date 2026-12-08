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
      <div className="flex h-64 flex-col items-center justify-center gap-5 rounded-2xl border border-slate-200/80 bg-[#F9FAF8] p-6 bg-studio-dots dark:border-zinc-800 dark:bg-[#0E1014]">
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
          className="group relative inline-flex items-center gap-2.5 rounded-full bg-[#111214] px-7 py-3.5 text-sm font-semibold text-white shadow-xl shadow-slate-900/15 hover:bg-zinc-800 dark:bg-[#C7F241] dark:text-[#111214] dark:shadow-[#C7F241]/10"
        >
          <MousePointerClick className="h-4 w-4 text-[#C7F241] dark:text-[#111214]" />
          <span>{pressed ? "Compressing Spring..." : "Click & Hold Pill"}</span>
          <span className="rounded-full bg-[#C7F241] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#111214] dark:bg-[#111214] dark:text-[#C7F241]">
            {settleMs}ms
          </span>
        </button>
        <p className="text-xs text-slate-500 dark:text-zinc-400">
          Press and release to observe detent compression and physical spring rebound.
        </p>
      </div>
    );
  }

  if (activePlayground === "toggle") {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-5 rounded-2xl border border-slate-200/80 bg-[#F9FAF8] p-6 bg-studio-dots dark:border-zinc-800 dark:bg-[#0E1014]">
        <button
          type="button"
          role="switch"
          aria-checked={toggled}
          onClick={() => setToggled((v) => !v)}
          style={{ transition: transitionStyle }}
          className={`relative flex h-12 w-24 items-center rounded-full border p-1.5 shadow-inner ${
            toggled
              ? "border-[#111214] bg-[#C7F241]"
              : "border-slate-300 bg-slate-200 dark:border-zinc-700 dark:bg-zinc-800"
          }`}
        >
          <span
            style={{
              transition: transitionStyle,
              transform: toggled ? "translateX(48px) scale(1.04)" : "translateX(0px) scale(0.95)",
            }}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#111214] text-white shadow-md"
          >
            {toggled ? <Check className="h-4 w-4 stroke-[2.5] text-[#C7F241]" /> : null}
          </span>
        </button>
        <div className="rounded-full bg-white px-3 py-1 font-mono text-xs text-slate-600 shadow-sm ring-1 ring-slate-200/80 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-800">
          State: <span className="font-semibold text-slate-900 dark:text-white">{toggled ? "ACTIVE" : "IDLE"}</span> ·
          Travel: <span className="font-semibold text-emerald-600 dark:text-[#C7F241]">48px</span>
        </div>
      </div>
    );
  }

  if (activePlayground === "drawer") {
    return (
      <div className="relative flex h-64 flex-col items-center justify-center overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F9FAF8] p-6 bg-studio-dots dark:border-zinc-800 dark:bg-[#0E1014]">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[#111214] px-5 py-2.5 text-sm font-medium text-white shadow-md hover:bg-zinc-800 dark:bg-[#C7F241] dark:text-[#111214]"
        >
          <Layers className="h-4 w-4 text-[#C7F241] dark:text-[#111214]" />
          Open Elastic Sheet
        </button>

        <div
          onClick={() => setDrawerOpen(false)}
          style={{ transition: "opacity 220ms ease" }}
          className={`absolute inset-0 bg-slate-950/30 backdrop-blur-[2px] ${
            drawerOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
          }`}
        />

        <div
          style={{
            transition: transitionStyle,
            transform: drawerOpen ? "translateY(0%)" : "translateY(115%)",
          }}
          className="absolute inset-x-4 bottom-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-zinc-800 dark:bg-[#13151A]"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#C7F241] text-[#111214]">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <span className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                Elastic Sheet Surface
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-zinc-400">
            Driven by pure CSS <code className="font-mono font-semibold text-slate-900 dark:text-[#C7F241]">linear(...)</code> with{" "}
            {settleMs}ms physical settle.
          </p>
        </div>
      </div>
    );
  }

  if (activePlayground === "toast") {
    return (
      <div className="flex h-64 flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#F9FAF8] p-4 bg-studio-dots dark:border-zinc-800 dark:bg-[#0E1014]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">Notification Stack</span>
          <button
            type="button"
            onClick={addToast}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111214] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-[#C7F241] dark:text-[#111214]"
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
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm dark:border-zinc-800 dark:bg-[#13151A]"
            >
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100">{t.title}</div>
                <div className="font-mono text-[10px] text-slate-500 dark:text-zinc-400">{t.sub}</div>
              </div>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200"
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
      <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-200/80 bg-[#F9FAF8] p-6 bg-studio-dots [perspective:900px] dark:border-zinc-800 dark:bg-[#0E1014]">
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
          className="w-72 cursor-crosshair rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-zinc-800 dark:bg-[#13151A]"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-[#C7F241] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111214]">
              3D SPRING RETURN
            </span>
            <Sparkles className="h-4 w-4 text-slate-900 dark:text-[#C7F241]" />
          </div>
          <h4 className="mt-3 text-sm font-bold text-slate-900 dark:text-zinc-100">
            Hover &amp; Release Surface
          </h4>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
            Move cursor across card, then exit to watch the spring settle back to 0°.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-slate-200/80 bg-[#F9FAF8] p-6 bg-studio-dots dark:border-zinc-800 dark:bg-[#0E1014]">
      <div
        onClick={() => setCmdExpanded((v) => !v)}
        style={{
          transition: transitionStyle,
          width: cmdExpanded ? "340px" : "220px",
          height: cmdExpanded ? "132px" : "46px",
        }}
        className="cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-xl dark:border-zinc-700 dark:bg-[#13151A]"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-zinc-100">
            <Search className="h-3.5 w-3.5 text-slate-500 dark:text-[#C7F241]" />
            <span>{cmdExpanded ? "Search motion tokens..." : "Command Bar"}</span>
          </div>
          <span className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
            <Command className="h-2.5 w-2.5" />K
          </span>
        </div>

        {cmdExpanded && (
          <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-2.5 text-xs text-slate-600 dark:border-zinc-800 dark:text-zinc-400">
            <div className="flex justify-between rounded-lg px-2 py-1 hover:bg-slate-100 dark:hover:bg-zinc-800">
              <span>Export CSS linear()</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-[#C7F241]">Enter</span>
            </div>
            <div className="flex justify-between rounded-lg px-2 py-1 hover:bg-slate-100 dark:hover:bg-zinc-800">
              <span>Run Easing Race</span>
              <span className="font-mono font-semibold text-indigo-600 dark:text-sky-400">Space</span>
            </div>
          </div>
        )}
      </div>
      <span className="text-xs text-slate-500 dark:text-zinc-400">Click the bar to morph layout dimensions.</span>
    </div>
  );
}
