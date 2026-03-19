"use client";

import Link from "next/link";
import type { Lineage } from "@/lib/genlayer";

function shortenAddress(addr: string): string {
  if (!addr || addr.length < 12) return addr || "None";
  return `${addr.slice(0, 8)}...${addr.slice(-6)}`;
}

export function LineageView({ lineage }: { lineage: Lineage }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6">
      <h2 className="text-sm font-medium text-muted mb-6">Lineage</h2>

      <div className="flex flex-col gap-6">
        {/* Generation badge */}
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
            <span className="text-2xl font-bold text-accent">{lineage.generation}</span>
          </div>
          <div>
            <div className="text-xs text-muted mb-0.5">Generation</div>
            <div className="text-sm">
              {lineage.generation === 0 ? "Genesis organism" : `${lineage.generation} mutations deep`}
            </div>
          </div>
        </div>

        {/* Parent */}
        <div>
          <div className="text-xs text-muted mb-2">Parent</div>
          {lineage.parent ? (
            <Link
              href={`/organism/${lineage.parent}`}
              className="inline-flex items-center gap-2 text-sm font-mono bg-surface-hover rounded-lg px-3 py-2 text-accent hover:bg-accent/10 transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-accent/50" />
              {shortenAddress(lineage.parent)}
            </Link>
          ) : (
            <span className="text-sm text-muted/50 italic">No parent — this is the origin</span>
          )}
        </div>

        {/* Children */}
        <div>
          <div className="text-xs text-muted mb-2">
            Children <span className="text-accent">{lineage.children.length}</span>
          </div>
          {lineage.children.length > 0 ? (
            <div className="flex flex-col gap-1.5">
              {lineage.children.map((child, i) => (
                <Link
                  key={child}
                  href={`/organism/${child}`}
                  className="inline-flex items-center gap-2 text-sm font-mono bg-surface-hover rounded-lg px-3 py-2 text-accent hover:bg-accent/10 transition-colors"
                >
                  <span className="w-2 h-2 rounded-full bg-accent/30" />
                  {shortenAddress(child)}
                  <span className="text-muted/30 text-xs ml-auto">Gen {lineage.generation + 1}</span>
                </Link>
              ))}
            </div>
          ) : (
            <span className="text-sm text-muted/50 italic">No offspring yet</span>
          )}
        </div>
      </div>
    </div>
  );
}
