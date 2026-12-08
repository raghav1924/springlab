"use client";

import { Play, RotateCcw } from "lucide-react";

export default function EasingRaceTrack({
  raceActive,
  onTriggerRace,
  linearEasing,
  settleMs,
  accent = "#f59e0b",
}) {
  const tracks = [
    {
      id: "spring",
      label: "RK4 Spring (CSS linear())",
      badge: `${settleMs}ms`,
      easing: linearEasing,
      duration: `${settleMs}ms`,
      color: accent,
    },
    {
      id: "bezier",
      label: "Cubic Bezier (0.22, 1, 0.36, 1)",
      badge: "420ms",
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      duration: "420ms",
      color: "#38bdf8",
    },
    {
      id: "linear",
      label: "Constant Linear",
      badge: "420ms",
      easing: "linear",
      duration: "420ms",
      color: "#71717a",
    },
  ];

  return (
    <div className="rounded-xl border border-zinc-800/90 bg-[#0b0d13] p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
            Side-by-Side Easing Race
          </h3>
          <p className="text-[11px] text-zinc-500">
            Compare physical overshoot & settle against standard curves (press Space)
          </p>
        </div>
        <button
          type="button"
          onClick={onTriggerRace}
          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/25"
        >
          {raceActive ? (
            <>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Track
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
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium text-zinc-300">{track.label}</span>
              <span className="font-mono text-zinc-500">{track.badge}</span>
            </div>
            <div className="relative h-7 w-full overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950/80 px-1.5">
              {/* Target finish line at 88% so overshoot is visible */}
              <div className="absolute bottom-0 right-[12%] top-0 w-px border-r border-dashed border-emerald-500/40" />
              <div
                style={{
                  transitionProperty: "transform",
                  transitionDuration: track.duration,
                  transitionTimingFunction: track.easing,
                  transform: raceActive ? "translateX(calc(100% * 6.5))" : "translateX(0px)",
                  backgroundColor: track.color,
                }}
                className="mt-1 h-4 w-8 rounded-md shadow-md"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
