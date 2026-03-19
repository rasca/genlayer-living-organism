"use client";

import { useState } from "react";
import { useCallMethod } from "@/hooks/useCallMethod";
import type { MethodInfo } from "@/hooks/useContractSchema";

function formatResult(value: unknown): string {
  if (value === null || value === undefined) return "null";
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return value;
    }
  }
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
}

function MethodCard({
  method,
  address,
  onStateChange,
}: {
  method: MethodInfo;
  address: string;
  onStateChange?: () => void;
}) {
  const [args, setArgs] = useState<Record<string, string>>({});
  const { calling, result, error, callView, callWrite } = useCallMethod(address);
  const [showResult, setShowResult] = useState(false);

  async function handleCall(e: React.FormEvent) {
    e.preventDefault();
    const orderedArgs = method.params.map((p) => {
      const val = args[p.name] ?? "";
      // Strip default value from type for comparison
      const baseType = p.type.split("=")[0].trim();
      if (baseType === "int" || baseType === "u256") return Number(val);
      if (baseType === "bool") return val.toLowerCase() === "true";
      return val;
    });

    if (method.readonly) {
      await callView(method.name, orderedArgs);
    } else {
      const res = await callWrite(method.name, orderedArgs);
      if (res) {
        // Write succeeded — refresh parent state
        onStateChange?.();
      }
    }
    setShowResult(true);
  }

  const isWrite = !method.readonly;

  return (
    <div className={`rounded-xl border overflow-hidden ${isWrite ? "border-amber-500/20 bg-surface" : "border-border bg-surface"}`}>
      {/* Header */}
      <div className="px-5 py-3 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-mono text-sm font-medium">{method.name}</span>
          {isWrite ? (
            <span className="text-xs px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
              write
            </span>
          ) : (
            <span className="text-xs px-2 py-0.5 rounded-md bg-accent/10 text-accent border border-accent/20">
              view
            </span>
          )}
        </div>
        <span className="text-xs text-muted font-mono">
          → {method.ret}
        </span>
      </div>

      {/* Body */}
      <form onSubmit={handleCall} className="px-5 py-4">
        {/* Params */}
        {method.params.length > 0 && (
          <div className="flex flex-col gap-3 mb-4">
            {method.params.map((param) => (
              <div key={param.name}>
                <label className="flex items-center gap-2 text-xs text-muted mb-1.5">
                  <span className="font-mono">{param.name}</span>
                  <span className="text-muted/40">{param.type}</span>
                </label>
                <input
                  type="text"
                  value={args[param.name] ?? ""}
                  onChange={(e) =>
                    setArgs((prev) => ({ ...prev, [param.name]: e.target.value }))
                  }
                  placeholder={param.type}
                  disabled={calling}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono placeholder:text-muted/30 focus:outline-none focus:border-accent/50 disabled:opacity-50"
                />
              </div>
            ))}
          </div>
        )}

        <button
          type="submit"
          disabled={calling}
          className={`w-full rounded-lg border font-medium py-2.5 text-sm transition-all disabled:opacity-30 disabled:cursor-not-allowed ${
            isWrite
              ? "bg-amber-500/10 border-amber-500/20 hover:border-amber-400/40 hover:text-amber-400"
              : "bg-surface-hover border-border hover:border-accent/30 hover:text-accent"
          }`}
        >
          {calling
            ? isWrite
              ? "Sending transaction..."
              : "Calling..."
            : isWrite
              ? "Send Transaction"
              : "Call"}
        </button>

        {/* Waiting indicator for writes */}
        {calling && isWrite && (
          <div className="mt-3 flex items-center gap-3 text-xs text-muted">
            <span className="inline-block w-3 h-3 border-2 border-amber-400 border-t-transparent rounded-full animate-spin shrink-0" />
            Awaiting validator consensus...
          </div>
        )}

        {/* Result */}
        {showResult && (result !== null || error) && (
          <div className="mt-4">
            {error ? (
              <div className="text-sm text-red-400 bg-red-400/10 rounded-lg px-4 py-3 border border-red-400/20 font-mono break-all">
                {error}
              </div>
            ) : (
              <div className="bg-background rounded-lg border border-border overflow-hidden">
                <div className="px-4 py-2 border-b border-border flex items-center justify-between">
                  <span className="text-xs text-muted">Output</span>
                  <span className="text-xs text-muted/40">{typeof result}</span>
                </div>
                <pre className="px-4 py-3 text-sm font-mono overflow-x-auto whitespace-pre-wrap break-all leading-relaxed">
                  {formatResult(result)}
                </pre>
              </div>
            )}
          </div>
        )}
      </form>
    </div>
  );
}

export function MethodCaller({
  methods,
  address,
  onStateChange,
}: {
  methods: MethodInfo[];
  address: string;
  onStateChange?: () => void;
}) {
  const viewMethods = methods.filter((m) => m.readonly);
  const writeMethods = methods.filter((m) => !m.readonly);

  if (methods.length === 0) {
    return (
      <div className="text-sm text-muted italic">No methods found</div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* View methods */}
      {viewMethods.length > 0 && (
        <div className="flex flex-col gap-4">
          <h3 className="text-xs font-medium text-muted uppercase tracking-wider">
            View Methods
          </h3>
          {viewMethods.map((method) => (
            <MethodCard key={method.name} method={method} address={address} onStateChange={onStateChange} />
          ))}
        </div>
      )}

      {/* Write methods */}
      {writeMethods.length > 0 && (
        <div className="flex flex-col gap-4">
          <h3 className="text-xs font-medium text-amber-400/70 uppercase tracking-wider">
            Write Methods
          </h3>
          {writeMethods.map((method) => (
            <MethodCard key={method.name} method={method} address={address} onStateChange={onStateChange} />
          ))}
        </div>
      )}
    </div>
  );
}
