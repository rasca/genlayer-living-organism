"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useOrganism } from "@/hooks/useOrganism";
import { useContractSchema } from "@/hooks/useContractSchema";
import { CodeView } from "@/components/CodeView";
import { LineageView } from "@/components/LineageView";
import { EvolvePanel } from "@/components/EvolvePanel";
import { MethodCaller } from "@/components/MethodCaller";

function shortenAddress(addr: string): string {
  if (!addr || addr.length < 12) return addr;
  return `${addr.slice(0, 8)}...${addr.slice(-6)}`;
}

type Tab = "methods" | "code" | "evolve";

export default function OrganismPage({
  params,
}: {
  params: Promise<{ address: string }>;
}) {
  const { address } = use(params);
  const { code, lineage, loading, error, refresh } = useOrganism(address);
  const { schema } = useContractSchema(code);
  const [tab, setTab] = useState<Tab>("methods");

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
          <Link href="/" className="text-sm text-accent hover:underline">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "methods", label: "Methods" },
    { key: "code", label: "Source Code" },
    { key: "evolve", label: "Evolve" },
  ];

  return (
    <div className="flex flex-col flex-1">
      {/* Header */}
      <header className="border-b border-border px-8 py-5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-5">
            <Link
              href="/"
              className="text-foreground hover:text-accent transition-colors text-sm font-bold tracking-tight"
            >
              Living Organism
            </Link>
            <span className="text-border text-lg">/</span>
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse-glow" />
              <h1 className="font-mono text-sm">{shortenAddress(address)}</h1>
            </div>
          </div>
          <span className="text-sm font-semibold text-accent bg-accent/10 px-3 py-1.5 rounded-lg border border-accent/20">
            Gen {lineage.generation}
          </span>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 px-8 py-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            <LineageView lineage={lineage} />

            {/* Constructor info */}
            {schema && schema.ctor.params.length > 0 && (
              <div className="rounded-2xl border border-border bg-surface p-5">
                <h2 className="text-sm font-medium text-muted mb-3">Constructor</h2>
                <div className="flex flex-col gap-1.5">
                  {schema.ctor.params.map((p) => (
                    <div key={p.name} className="flex items-center gap-2 text-xs font-mono">
                      <span className="text-foreground">{p.name}</span>
                      <span className="text-muted/40">{p.type}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-center gap-2 text-muted/30 text-xs pt-4">
              <span>Powered by</span>
              <span className="font-semibold text-muted/50">GenLayer</span>
            </div>
          </div>

          {/* Main panel */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            {/* Tabs */}
            <div className="flex items-center gap-1 border-b border-border">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
                    tab === t.key
                      ? "border-accent text-accent"
                      : "border-transparent text-muted hover:text-foreground"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            {tab === "methods" && (
              <div>
                {schema ? (
                  <MethodCaller
                    methods={schema.methods}
                    address={address}
                    onStateChange={refresh}
                  />
                ) : (
                  <div className="text-sm text-muted italic">Could not load contract schema</div>
                )}
              </div>
            )}

            {tab === "code" && <CodeView code={code} />}

            {tab === "evolve" && (
              <EvolvePanel address={address} onEvolved={refresh} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
