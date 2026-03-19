"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useEvolve } from "@/hooks/useEvolve";

export function EvolvePanel({
  address,
  onEvolved,
}: {
  address: string;
  onEvolved?: () => void;
}) {
  const [suggestion, setSuggestion] = useState("");
  const { evolving, childAddress, error, evolve } = useEvolve(address);
  const router = useRouter();

  async function handleEvolve(e: React.FormEvent) {
    e.preventDefault();
    const child = await evolve(suggestion);
    if (child) {
      setSuggestion("");
      onEvolved?.();
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse-glow" />
        <h2 className="text-sm font-medium text-muted">Evolve</h2>
      </div>

      <form onSubmit={handleEvolve} className="flex flex-col gap-4">
        <textarea
          value={suggestion}
          onChange={(e) => setSuggestion(e.target.value)}
          placeholder="Suggest a mutation direction... (optional)"
          rows={4}
          disabled={evolving}
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm font-mono placeholder:text-muted/40 focus:outline-none focus:border-accent/50 resize-none disabled:opacity-50 transition-colors"
        />
        <button
          type="submit"
          disabled={evolving}
          className="w-full rounded-xl bg-accent text-background font-semibold py-3.5 text-sm transition-all hover:bg-green-400 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          {evolving ? "Mutating..." : "Trigger Evolution"}
        </button>
      </form>

      {evolving && (
        <div className="mt-5 flex items-center gap-3 text-sm text-muted bg-accent/5 rounded-xl px-4 py-3 border border-accent/10">
          <span className="inline-block w-4 h-4 border-2 border-accent border-t-transparent rounded-full animate-spin shrink-0" />
          <span>Awaiting validator consensus on the mutation...</span>
        </div>
      )}

      {error && (
        <div className="mt-5 text-sm text-red-400 bg-red-400/10 rounded-xl px-4 py-3 border border-red-400/20">
          {error}
        </div>
      )}

      {childAddress && (
        <div className="mt-5 bg-accent/5 rounded-xl px-4 py-4 border border-accent/20">
          <div className="text-accent font-medium mb-2">New organism spawned</div>
          <button
            onClick={() => router.push(`/organism/${childAddress}`)}
            className="font-mono text-sm text-accent hover:underline break-all text-left"
          >
            {childAddress}
          </button>
        </div>
      )}
    </div>
  );
}
