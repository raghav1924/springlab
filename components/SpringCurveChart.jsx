"use client";

import { useMemo } from "react";

export default function SpringCurveChart({
  simulation,
  accent = "#f59e0b",
  showVelocity = true,
}) {
  const { samples, metrics } = simulation;

  const chart = useMemo(() => {
    const width = 640;
    const height = 220;
    const padX = 36;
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

    // Normalize velocity onto the same canvas for phase inspection
    const maxAbsV = Math.max(
      1,
      ...samples.map((s) => Math.abs(s.v))
    );
    const velPoints = samples
      .map((s) => {
        const normV = 0.5 + (s.v / maxAbsV) * 0.45;
        return `${toX(s.tMs).toFixed(1)},${toY(normV).toFixed(1)}`;
      })
      .join(" ");

    // Peak overshoot marker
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
      padY,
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
      peakVal: peakSample.x,
      peakT: peakSample.tMs,
    };
  }, [samples, metrics]);

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-zinc-800/90 bg-[#090b10] p-3">
      <div className="mb-2 flex items-center justify-between text-[11px] text-zinc-400">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-zinc-200">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: accent }}
            />
            x(t) Displacement
          </span>
          {showVelocity && (
            <span className="inline-flex items-center gap-1.5 font-mono text-sky-400">
              <span className="h-0.5 w-3 border-t border-dashed border-sky-400" />
              v(t) Velocity
            </span>
          )}
        </div>
        <span className="font-mono text-zinc-500">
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
          <linearGradient id="springAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.24" />
            <stop offset="100%" stopColor={accent} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal reference lines */}
        <line
          x1={chart.padX}
          y1={chart.baselineY}
          x2={chart.padX + chart.innerW}
          y2={chart.baselineY}
          stroke="#27272a"
          strokeWidth="1"
        />
        <rect
          x={chart.padX}
          y={chart.bandTop}
          width={chart.innerW}
          height={Math.max(2, chart.bandBottom - chart.bandTop)}
          fill="rgba(16, 185, 129, 0.08)"
        />
        <line
          x1={chart.padX}
          y1={chart.targetY}
          x2={chart.padX + chart.innerW}
          y2={chart.targetY}
          stroke="#10b981"
          strokeOpacity="0.45"
          strokeDasharray="4 4"
          strokeWidth="1"
        />

        {/* Labels */}
        <text
          x={8}
          y={chart.targetY + 3}
          fill="#10b981"
          fontSize="10"
          fontFamily="monospace"
        >
          1.0
        </text>
        <text
          x={8}
          y={chart.baselineY + 3}
          fill="#71717a"
          fontSize="10"
          fontFamily="monospace"
        >
          0.0
        </text>

        {/* Area under displacement */}
        <path d={chart.areaPath} fill="url(#springAreaGrad)" />

        {/* Velocity curve */}
        {showVelocity && (
          <polyline
            fill="none"
            stroke="#38bdf8"
            strokeOpacity="0.65"
            strokeWidth="1.5"
            strokeDasharray="4 3"
            points={chart.velPoints}
          />
        )}

        {/* Displacement curve */}
        <polyline
          fill="none"
          stroke={accent}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={chart.dispPoints}
        />

        {/* Peak overshoot marker */}
        {metrics.overshootPct > 0.2 && (
          <g>
            <circle
              cx={chart.peakX}
              cy={chart.peakY}
              r="4.5"
              fill="#090b10"
              stroke={accent}
              strokeWidth="2"
            />
            <text
              x={Math.min(chart.width - 96, chart.peakX + 8)}
              y={Math.max(14, chart.peakY - 6)}
              fill="#fafafa"
              fontSize="10"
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
