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
      pillClass: "bg-blue-600",
    },
    {
      id: "bezier",
      label: "Cubic Bezier (0.22, 1, 0.36, 1)",
      badge: "420ms",
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      duration: "420ms",
      pillClass: "bg-zinc-900 dark:bg-zinc-200",
    },
    {
      id: "linear",
      label: "Constant Linear",
      badge: "420ms",
      easing: "linear",
      duration: "420ms",
      pillClass: "bg-zinc-400 dark:bg-zinc-600",
    },
  ];

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
            Side-by-Side Easing Race
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Compare physical overshoot &amp; settle (press Space)
          </p>
        </div>
        <button
          type="button"
          onClick={onTriggerRace}
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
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

      <div className="space-y-3.5">
        {tracks.map((track) => (
          <div key={track.id} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">{track.label}</span>
              <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">{track.badge}</span>
            </div>
            <div className="relative h-7 w-full overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 px-1.5 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="absolute bottom-0 right-[12%] top-0 w-px border-r border-dashed border-emerald-500/60" />
              <div
                style={{
                  transitionProperty: "transform",
                  transitionDuration: track.duration,
                  transitionTimingFunction: track.easing,
                  transform: raceActive ? "translateX(calc(100% * 6.5))" : "translateX(0px)",
                }}
                className={`mt-1.5 h-3.5 w-7 rounded-full shadow-xs ${track.pillClass}`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
