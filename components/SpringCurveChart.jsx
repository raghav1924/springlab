"use client";

import { useMemo, useState } from "react";

export default function SpringCurveChart({
  simulation,
  showVelocity = true,
}) {
  const { samples, metrics } = simulation;
  const [hoverIdx, setHoverIdx] = useState(null);

  const chart = useMemo(() => {
    const width = 640;
    const height = 230;
    const padL = 36;
    const padR = 16;
    const padT = 18;
    const padB = 28;
    const innerW = width - padL - padR;
    const innerH = height - padT - padB;

    const maxT = Math.max(100, metrics.settleMs);
    const minVal = Math.min(-0.1, metrics.minX - 0.04);
    const maxVal = Math.max(1.25, metrics.maxX + 0.08);
    const spanY = maxVal - minVal;

    const toX = (tMs) => padL + (tMs / maxT) * innerW;
    const toY = (val) => padT + ((maxVal - val) / spanY) * innerH;

    const dispPoints = samples
      .map((s) => `${toX(s.tMs).toFixed(1)},${toY(s.x).toFixed(1)}`)
      .join(" ");

    const maxAbsV = Math.max(1, ...samples.map((s) => Math.abs(s.v)));
    const velPoints = samples
      .map((s) => {
        const normV = 0.5 + (s.v / maxAbsV) * 0.42;
        return `${toX(s.tMs).toFixed(1)},${toY(normV).toFixed(1)}`;
      })
      .join(" ");

    let peakSample = samples[0];
    for (const s of samples) {
      if (s.x > peakSample.x) peakSample = s;
    }

    const baselineY = toY(0);
    const areaPath = `M ${toX(0).toFixed(1)},${baselineY.toFixed(1)} L ${dispPoints} L ${toX(
      samples[samples.length - 1].tMs
    ).toFixed(1)},${baselineY.toFixed(1)} Z`;

    const yTicks = [0, 0.5, 1.0].map((v) => ({
      val: v.toFixed(1),
      y: toY(v),
    }));

    const xTicks = [0, 0.25, 0.5, 0.75, 1].map((r) => ({
      label: `${Math.round(r * maxT)}ms`,
      x: toX(r * maxT),
    }));

    return {
      width,
      height,
      padL,
      padR,
      padT,
      innerW,
      innerH,
      dispPoints,
      velPoints,
      areaPath,
      yTicks,
      xTicks,
      toX,
      toY,
      peakX: toX(peakSample.tMs),
      peakY: toY(peakSample.x),
      peakT: peakSample.tMs,
    };
  }, [samples, metrics]);

  const hoveredSample =
    hoverIdx !== null && samples[hoverIdx] ? samples[hoverIdx] : null;

  return (
    <div className="relative w-full">
      <div className="mb-3 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-medium text-zinc-900 dark:text-zinc-100">
            <span className="h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-500" />
            Displacement x(t)
          </span>
          {showVelocity && (
            <span className="inline-flex items-center gap-1.5 font-medium text-zinc-500 dark:text-zinc-400">
              <span className="h-0.5 w-3 border-t border-dashed border-emerald-500" />
              Velocity v(t)
            </span>
          )}
        </div>
        {hoveredSample ? (
          <div className="flex items-center gap-3 rounded-md border border-zinc-200 bg-white px-2.5 py-0.5 font-mono text-[11px] text-zinc-900 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
            <span>t={hoveredSample.tMs}ms</span>
            <span className="text-blue-600 dark:text-blue-400">
              x={hoveredSample.x.toFixed(3)}
            </span>
            <span className="text-emerald-600 dark:text-emerald-400">
              v={hoveredSample.v.toFixed(2)}
            </span>
          </div>
        ) : (
          <span className="font-mono text-[11px] text-zinc-400">
            Hover curve to inspect
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${chart.width} ${chart.height}`}
        className="h-52 w-full select-none"
        role="img"
        aria-label="Spring displacement and velocity area chart"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / rect.width) * chart.width;
          const ratio = Math.max(
            0,
            Math.min(1, (relX - chart.padL) / chart.innerW)
          );
          setHoverIdx(Math.round(ratio * (samples.length - 1)));
        }}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="shadcnAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#2563eb" stopOpacity="0.28" />
            <stop offset="95%" stopColor="#2563eb" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal shadcn-style gridlines */}
        {chart.yTicks.map((t) => (
          <g key={t.val}>
            <line
              x1={chart.padL}
              y1={t.y}
              x2={chart.padL + chart.innerW}
              y2={t.y}
              stroke="currentColor"
              className="text-zinc-200 dark:text-zinc-800"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
            <text
              x={chart.padL - 8}
              y={t.y + 3}
              textAnchor="end"
              fill="currentColor"
              className="text-zinc-400 dark:text-zinc-500"
              fontSize="10"
              fontFamily="monospace"
            >
              {t.val}
            </text>
          </g>
        ))}

        {/* X-axis ticks */}
        {chart.xTicks.map((t) => (
          <text
            key={t.label}
            x={t.x}
            y={chart.height - 6}
            textAnchor="middle"
            fill="currentColor"
            className="text-zinc-400 dark:text-zinc-500"
            fontSize="10"
            fontFamily="monospace"
          >
            {t.label}
          </text>
        ))}

        {/* Area fill */}
        <path d={chart.areaPath} fill="url(#shadcnAreaGrad)" />

        {/* Velocity dashed line */}
        {showVelocity && (
          <polyline
            fill="none"
            stroke="#10b981"
            strokeOpacity="0.7"
            strokeWidth="1.5"
            strokeDasharray="4 3"
            points={chart.velPoints}
          />
        )}

        {/* Primary Displacement line */}
        <polyline
          fill="none"
          stroke="#2563eb"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={chart.dispPoints}
        />

        {/* Peak overshoot badge */}
        {metrics.overshootPct > 0.2 && (
          <g>
            <circle
              cx={chart.peakX}
              cy={chart.peakY}
              r="4"
              fill="#ffffff"
              stroke="#2563eb"
              strokeWidth="2"
            />
            <text
              x={Math.min(chart.width - 96, chart.peakX + 8)}
              y={Math.max(12, chart.peakY - 6)}
              fill="#2563eb"
              fontSize="10"
              fontWeight="600"
              fontFamily="monospace"
            >
              +{metrics.overshootPct}% @ {chart.peakT}ms
            </text>
          </g>
        )}

        {/* Interactive crosshair */}
        {hoveredSample && (
          <g>
            <line
              x1={chart.toX(hoveredSample.tMs)}
              y1={chart.padT}
              x2={chart.toX(hoveredSample.tMs)}
              y2={chart.padT + chart.innerH}
              stroke="currentColor"
              className="text-zinc-300 dark:text-zinc-700"
              strokeWidth="1"
            />
            <circle
              cx={chart.toX(hoveredSample.tMs)}
              cy={chart.toY(hoveredSample.x)}
              r="4.5"
              fill="#2563eb"
              stroke="#ffffff"
              strokeWidth="2"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
