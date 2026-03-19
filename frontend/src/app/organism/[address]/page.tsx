"use client";

import { use } from "react";
import Link from "next/link";
import { useOrganism } from "@/hooks/useOrganism";
import { CodeView } from "@/components/CodeView";
import { LineageView } from "@/components/LineageView";
import { EvolvePanel } from "@/components/EvolvePanel";

function shortenAddress(addr: string): string {
  if (!addr || addr.length < 12) return addr;
  return `${addr.slice(0, 8)}...${addr.slice(-6)}`;
}

export default function OrganismPage({
  params,
}: {
  params: Promise<{ address: string }>;
}) {
  const { address } = use(params);
  const { code, lineage, loading, error, refresh } = useOrganism(address);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-2 border-accent/30 flex items-center justify-center">
            <div className="w-5 h-5 rounded-full border-2 border-accent border-t-transparent animate-spin" />
          </div>
          <span className="text-muted text-sm">Loading organism...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="flex flex-col items-center gap-5 max-w-md text-center">
          <div className="w-14 h-14 rounded-full bg-red-400/10 border border-red-400/20 flex items-center justify-center">
            <span className="text-red-400 text-xl">!</span>
          </div>
          <div>
            <div className="text-lg font-medium mb-2">Failed to load organism</div>
            <div className="text-sm text-muted">{error}</div>
          </div>
          <Link
            href="/"
            className="text-sm text-accent hover:underline"
          >
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1">
      {/* Header */}
      <header className="border-b border-border px-8 py-5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-5">
            <Link
              href="/"
              className="text-muted hover:text-foreground transition-colors text-sm font-medium"
            >
              Home
            </Link>
            <span className="text-border text-lg">/</span>
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse-glow" />
              <h1 className="font-mono text-sm">{shortenAddress(address)}</h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold text-accent bg-accent/10 px-3 py-1.5 rounded-lg border border-accent/20">
              Gen {lineage.generation}
            </span>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 px-8 py-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 flex flex-col gap-8">
            <CodeView code={code} />
          </div>
          <div className="flex flex-col gap-6">
            <LineageView lineage={lineage} />
            <EvolvePanel address={address} onEvolved={refresh} />

            {/* Footer */}
            <div className="flex items-center justify-center gap-2 text-muted/30 text-xs pt-4">
              <span>Powered by</span>
              <span className="font-semibold text-muted/50">GenLayer</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
