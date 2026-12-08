"use client";

import { useState } from "react";
import { Check, Copy, Download, ShieldCheck } from "lucide-react";
import { generateCodeExport } from "@/lib/springPhysics";

const FORMATS = [
  { id: "css", label: "CSS linear()" },
  { id: "framer", label: "Framer Motion" },
  { id: "tailwind", label: "Tailwind v4" },
  { id: "waapi", label: "WAAPI JS" },
];

export default function CodeExportPanel({
  simulation,
  presetName,
  includeReducedMotion,
  onToggleReducedMotion,
}) {
  const [format, setFormat] = useState("css");
  const [copied, setCopied] = useState(false);

  const code = generateCodeExport({
    format,
    simulation,
    presetName,
    includeReducedMotion,
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const ext = format === "framer" || format === "waapi" ? "js" : "css";
    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `springlab-${presetName.toLowerCase().replace(/\s+/g, "-")}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col rounded-xl border border-zinc-800/90 bg-[#0b0d13]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 px-4 py-2.5">
        <div className="flex items-center gap-1">
          {FORMATS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFormat(f.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                format === f.id
                  ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                  : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-200 border border-transparent"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleReducedMotion}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
              includeReducedMotion
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-zinc-800 bg-zinc-900 text-zinc-400"
            }`}
            title="Include prefers-reduced-motion accessibility guard"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Reduced-Motion Guard
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:border-zinc-500"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:border-zinc-500"
            title="Download snippet"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <pre className="max-h-60 overflow-auto p-4 font-mono text-xs leading-relaxed text-zinc-300">
        <code>{code}</code>
      </pre>
    </div>
  );
}
