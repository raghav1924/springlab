"use client";

import { Play, RotateCcw } from "lucide-react";

export default function EasingRaceTrack({
  raceActive,
  onTriggerRace,
  linearEasing,
  settleMs,
}) {
  const tracks = [
    {
      id: "spring",
      label: "RK4 Spring (CSS linear())",
      badge: `${settleMs}ms`,
      easing: linearEasing,
      duration: `${settleMs}ms`,
      pillClass: "bg-[#111214] ring-2 ring-[#C7F241] dark:bg-[#C7F241] dark:ring-0",
    },
    {
      id: "bezier",
      label: "Cubic Bezier (0.22, 1, 0.36, 1)",
      badge: "420ms",
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      duration: "420ms",
      pillClass: "bg-indigo-500",
    },
    {
      id: "linear",
      label: "Constant Linear",
      badge: "420ms",
      easing: "linear",
      duration: "420ms",
      pillClass: "bg-slate-400 dark:bg-zinc-600",
    },
  ];

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
            Side-by-Side Easing Race
          </h3>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Compare overshoot &amp; settle (press Space)
          </p>
        </div>
        <button
          type="button"
          onClick={onTriggerRace}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#111214] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-zinc-800 dark:bg-[#C7F241] dark:text-[#111214]"
        >
          {raceActive ? (
            <>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current" />
              Run Race
            </>
          )}
        </button>
      </div>

      <div className="space-y-3">
        {tracks.map((track) => (
          <div key={track.id} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-zinc-300">{track.label}</span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400">{track.badge}</span>
            </div>
            <div className="relative h-8 w-full overflow-hidden rounded-xl border border-slate-200/80 bg-[#F9FAF8] px-1.5 bg-hatch dark:border-zinc-800 dark:bg-[#0E1014]">
              <div className="absolute bottom-0 right-[12%] top-0 w-px border-r border-dashed border-emerald-500/60" />
              <div
                style={{
                  transitionProperty: "transform",
                  transitionDuration: track.duration,
                  transitionTimingFunction: track.easing,
                  transform: raceActive ? "translateX(calc(100% * 6.5))" : "translateX(0px)",
                }}
                className={`mt-1.5 h-4 w-8 rounded-full shadow-sm ${track.pillClass}`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
