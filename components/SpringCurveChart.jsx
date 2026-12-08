"use client";

import { useMemo } from "react";

export default function SpringCurveChart({
  simulation,
  showVelocity = true,
}) {
  const { samples, metrics } = simulation;

  const chart = useMemo(() => {
    const width = 640;
    const height = 220;
    const padX = 38;
    const padY = 24;
    const innerW = width - padX * 2;
    const innerH = height - padY * 2;

    const maxT = Math.max(100, metrics.settleMs);
    const minVal = Math.min(-0.15, metrics.minX - 0.05);
    const maxVal = Math.max(1.3, metrics.maxX + 0.08);
    const spanY = maxVal - minVal;

    const toX = (tMs) => padX + (tMs / maxT) * innerW;
    const toY = (val) => padY + ((maxVal - val) / spanY) * innerH;

    const dispPoints = samples
      .map((s) => `${toX(s.tMs).toFixed(1)},${toY(s.x).toFixed(1)}`)
      .join(" ");

    const maxAbsV = Math.max(1, ...samples.map((s) => Math.abs(s.v)));
    const velPoints = samples
      .map((s) => {
        const normV = 0.5 + (s.v / maxAbsV) * 0.45;
        return `${toX(s.tMs).toFixed(1)},${toY(normV).toFixed(1)}`;
      })
      .join(" ");

    let peakSample = samples[0];
    for (const s of samples) {
      if (s.x > peakSample.x) peakSample = s;
    }

    const targetY = toY(1);
    const baselineY = toY(0);
    const bandTop = toY(1.02);
    const bandBottom = toY(0.98);

    const areaPath = `M ${toX(0).toFixed(1)},${baselineY.toFixed(1)} L ${dispPoints} L ${toX(
      samples[samples.length - 1].tMs
    ).toFixed(1)},${baselineY.toFixed(1)} Z`;

    return {
      width,
      height,
      padX,
      innerW,
      targetY,
      baselineY,
      bandTop,
      bandBottom,
      dispPoints,
      velPoints,
      areaPath,
      peakX: toX(peakSample.tMs),
      peakY: toY(peakSample.x),
      peakT: peakSample.tMs,
    };
  }, [samples, metrics]);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F9FAF8] p-3.5 dark:border-zinc-800 dark:bg-[#0E1014]">
      <div className="mb-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-mono font-medium text-slate-900 dark:text-zinc-100">
            <span className="h-2.5 w-2.5 rounded-full bg-[#111214] ring-2 ring-[#C7F241] dark:bg-[#C7F241] dark:ring-0" />
            x(t) Displacement
          </span>
          {showVelocity && (
            <span className="inline-flex items-center gap-1.5 font-mono text-indigo-600 dark:text-sky-400">
              <span className="h-0.5 w-3 border-t-2 border-dashed border-indigo-500 dark:border-sky-400" />
              v(t) Velocity
            </span>
          )}
        </div>
        <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] text-slate-600 shadow-sm ring-1 ring-slate-200/70 dark:bg-zinc-900 dark:text-zinc-400 dark:ring-zinc-800">
          0ms → {metrics.settleMs}ms
        </span>
      </div>

      <svg
        viewBox={`0 0 ${chart.width} ${chart.height}`}
        className="h-48 w-full select-none"
        role="img"
        aria-label="Spring displacement and velocity curve"
      >
        <defs>
          <linearGradient id="springAreaGradLight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#84cc16" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#84cc16" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        <line
          x1={chart.padX}
          y1={chart.baselineY}
          x2={chart.padX + chart.innerW}
          y2={chart.baselineY}
          stroke="currentColor"
          className="text-slate-200 dark:text-zinc-800"
          strokeWidth="1"
        />
        <rect
          x={chart.padX}
          y={chart.bandTop}
          width={chart.innerW}
          height={Math.max(3, chart.bandBottom - chart.bandTop)}
          fill="rgba(16, 185, 129, 0.12)"
        />
        <line
          x1={chart.padX}
          y1={chart.targetY}
          x2={chart.padX + chart.innerW}
          y2={chart.targetY}
          stroke="#10b981"
          strokeOpacity="0.6"
          strokeDasharray="4 4"
          strokeWidth="1.2"
        />

        <text x={8} y={chart.targetY + 3} fill="#059669" fontSize="10" fontFamily="monospace">
          1.0
        </text>
        <text x={8} y={chart.baselineY + 3} fill="#94a3b8" fontSize="10" fontFamily="monospace">
          0.0
        </text>

        <path d={chart.areaPath} fill="url(#springAreaGradLight)" />

        {showVelocity && (
          <polyline
            fill="none"
            stroke="#6366f1"
            strokeOpacity="0.6"
            strokeWidth="1.6"
            strokeDasharray="4 3"
            points={chart.velPoints}
          />
        )}

        <polyline
          fill="none"
          stroke="#111214"
          className="dark:stroke-[#C7F241]"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={chart.dispPoints}
        />

        {metrics.overshootPct > 0.2 && (
          <g>
            <circle
              cx={chart.peakX}
              cy={chart.peakY}
              r="5"
              fill="#C7F241"
              stroke="#111214"
              strokeWidth="2"
            />
            <rect
              x={Math.min(chart.width - 118, chart.peakX + 8)}
              y={Math.max(6, chart.peakY - 18)}
              width="106"
              height="18"
              rx="9"
              fill="#111214"
            />
            <text
              x={Math.min(chart.width - 110, chart.peakX + 16)}
              y={Math.max(18, chart.peakY - 6)}
              fill="#C7F241"
              fontSize="10"
              fontWeight="600"
              fontFamily="monospace"
            >
              +{metrics.overshootPct}% @ {chart.peakT}ms
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
