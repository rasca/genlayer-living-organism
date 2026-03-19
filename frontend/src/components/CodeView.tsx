"use client";

import { useState } from "react";

export function CodeView({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const lines = code.split("\n");

  return (
    <div className="rounded-2xl border border-border bg-surface overflow-hidden glow-green-sm">
      <div className="flex items-center justify-between px-6 py-3 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-accent/50 animate-pulse-glow" />
          <span className="text-sm font-medium text-muted">Source Code</span>
        </div>
        <button
          onClick={handleCopy}
          className="text-sm text-muted hover:text-foreground transition-colors px-3 py-1 rounded-lg hover:bg-surface-hover"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
        <pre className="text-sm font-mono p-6 leading-7">
          {lines.map((line, i) => (
            <div key={i} className="flex hover:bg-white/[0.02] -mx-6 px-6">
              <span className="text-muted/40 select-none w-12 text-right mr-6 shrink-0">
                {i + 1}
              </span>
              <span>{line}</span>
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}
