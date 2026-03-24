"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useOrganism } from "@/hooks/useOrganism";
import { useContractSchema } from "@/hooks/useContractSchema";
import { CodeView } from "@/components/CodeView";
import { EvolvePanel } from "@/components/EvolvePanel";
import { MethodCaller } from "@/components/MethodCaller";

function shortenAddress(addr: string): string {
  if (!addr || addr.length < 12) return addr || "None";
  return `${addr.slice(0, 8)}...${addr.slice(-6)}`;
}

type Panel = "methods" | "code" | "evolve" | null;

export default function OrganismPage({
  params,
}: {
  params: Promise<{ address: string }>;
}) {
  const { address } = use(params);
  const { code, lineage, renderHtml, loading, deploying, error, refresh } = useOrganism(address);
  const { schema } = useContractSchema(code);
  const [panel, setPanel] = useState<Panel>(null);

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

  if (deploying) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-2 border-accent/30 flex items-center justify-center">
            <div className="w-5 h-5 rounded-full border-2 border-accent border-t-transparent animate-spin" />
          </div>
          <span className="text-muted text-sm">Organism is being deployed...</span>
          <span className="text-muted/50 text-xs font-mono">{shortenAddress(address)}</span>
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

  const togglePanel = (p: Panel) => setPanel(panel === p ? null : p);

  return (
    <div className="flex flex-col flex-1">
      {/* Header bar */}
      <header className="border-b border-border px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-4 flex-wrap">
          {/* Identity */}
          <Link
            href="/"
            className="text-foreground hover:text-accent transition-colors text-sm font-bold tracking-tight"
          >
            Living Organism
          </Link>
          <span className="text-border">/</span>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse-glow" />
            <span className="font-mono text-xs">{shortenAddress(address)}</span>
          </div>
          <span className="text-sm font-semibold text-accent bg-accent/10 px-2 py-0.5 rounded border border-accent/20">
            Gen {lineage.generation}
          </span>

          {/* Lineage links */}
          <div className="flex items-center gap-3 ml-2 text-xs">
            {lineage.parent && (
              <Link
                href={`/organism/${lineage.parent}`}
                className="text-muted hover:text-accent transition-colors flex items-center gap-1"
              >
                <span className="text-muted/50">&larr;</span> Parent
              </Link>
            )}
            {lineage.children.length > 0 && (
              <div className="flex items-center gap-1.5">
                <span className="text-muted/50">Children:</span>
                {lineage.children.map((child) => (
                  <Link
                    key={child}
                    href={`/organism/${child}`}
                    className="font-mono text-accent/70 hover:text-accent transition-colors"
                  >
                    {shortenAddress(child)}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Panel toggles */}
          <div className="flex items-center gap-1 ml-auto">
            {(["methods", "code", "evolve"] as const).map((p) => (
              <button
                key={p}
                onClick={() => togglePanel(p)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  panel === p
                    ? "bg-accent/15 text-accent border border-accent/30"
                    : "text-muted hover:text-foreground hover:bg-surface-hover border border-transparent"
                }`}
              >
                {p === "methods" ? "Methods" : p === "code" ? "Source" : "Evolve"}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Collapsible panel */}
      {panel && (
        <div className="border-b border-border bg-surface">
          <div className="max-w-7xl mx-auto px-6 py-6">
            {panel === "methods" && (
              schema ? (
                <MethodCaller methods={schema.methods} address={address} onStateChange={refresh} />
              ) : (
                <div className="text-sm text-muted italic">Could not load contract schema</div>
              )
            )}
            {panel === "code" && <CodeView code={code} />}
            {panel === "evolve" && <EvolvePanel address={address} onEvolved={refresh} />}
          </div>
        </div>
      )}

      {/* Main content — rendered HTML */}
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-4xl">
          {renderHtml ? (
            <div
              className="rounded-2xl border border-border bg-surface overflow-hidden"
              dangerouslySetInnerHTML={{ __html: renderHtml }}
            />
          ) : (
            <div className="text-center text-muted text-sm italic">
              This organism has no render method yet.
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-3 text-center">
        <span className="text-muted/30 text-xs">
          Powered by <span className="font-semibold text-muted/50">GenLayer</span>
        </span>
      </footer>
    </div>
  );
}
