"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const [address, setAddress] = useState("");
  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = address.trim();
    if (trimmed) {
      router.push(`/organism/${trimmed}`);
    }
  }

  return (
    <div className="flex flex-col flex-1 items-center justify-center px-6 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-accent/5 blur-[120px] animate-pulse-glow pointer-events-none" />

      <main className="flex flex-col items-center gap-12 max-w-xl w-full relative z-10">
        {/* Organism icon */}
        <div className="animate-float">
          <div className="w-20 h-20 rounded-full border-2 border-accent/30 flex items-center justify-center glow-green">
            <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
              <div className="w-4 h-4 rounded-full bg-accent animate-pulse-glow" />
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4 text-center">
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">
            Living Organism
          </h1>
          <p className="text-muted text-xl max-w-md leading-relaxed">
            Self-evolving intelligent contracts that mutate, reproduce, and form living ecosystems
          </p>
        </div>

        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-5">
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter contract address (0x...)"
            className="w-full rounded-xl border border-border bg-surface px-5 py-4 text-base font-mono placeholder:text-muted/60 focus:outline-none focus:border-accent/50 focus:glow-green-sm transition-all"
          />
          <button
            type="submit"
            disabled={!address.trim()}
            className="w-full rounded-xl bg-accent text-background font-semibold py-4 text-base transition-all hover:bg-green-400 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            Explore Organism
          </button>
        </form>

        {/* Powered by */}
        <div className="flex items-center gap-2 text-muted/50 text-sm">
          <span>Powered by</span>
          <span className="font-semibold text-muted/70">GenLayer</span>
        </div>
      </main>
    </div>
  );
}
