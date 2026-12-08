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
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F9FAF8] dark:border-zinc-800 dark:bg-[#0E1014]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-white px-4 py-2.5 dark:border-zinc-800 dark:bg-[#13151A]">
        <div className="flex flex-wrap items-center gap-1.5">
          {FORMATS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFormat(f.id)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                format === f.id
                  ? "bg-[#111214] text-white dark:bg-[#C7F241] dark:text-[#111214]"
                  : "text-slate-600 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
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
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
              includeReducedMotion
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                : "border-slate-200 bg-white text-slate-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Reduced-Motion Guard
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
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
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white p-1.5 text-slate-700 shadow-sm hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            title="Download snippet"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <pre className="max-h-56 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-800 dark:text-zinc-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}
