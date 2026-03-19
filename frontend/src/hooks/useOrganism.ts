"use client";

import { useState, useEffect, useCallback } from "react";
import { getClient, type Lineage } from "@/lib/genlayer";
import type { Address } from "genlayer-js/types";

interface OrganismData {
  code: string;
  lineage: Lineage;
  loading: boolean;
  error: string | null;
}

export function useOrganism(address: string): OrganismData & { refresh: () => void } {
  const [code, setCode] = useState("");
  const [lineage, setLineage] = useState<Lineage>({
    generation: 0,
    parent: "",
    children: [],
    address: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async (showLoading = true) => {
    console.log("[useOrganism] Fetching data for:", address);
    if (showLoading) setLoading(true);
    setError(null);
    try {
      const client = getClient();
      const addr = address as Address;

      console.log("[useOrganism] Calling get_code...");
      const codePromise = client.readContract({
        address: addr,
        functionName: "get_code",
        args: [],
      });

      console.log("[useOrganism] Calling get_lineage...");
      const lineagePromise = client.readContract({
        address: addr,
        functionName: "get_lineage",
        args: [],
      });

      const [codeResult, lineageResult] = await Promise.all([codePromise, lineagePromise]);

      console.log("[useOrganism] get_code result:", typeof codeResult, String(codeResult).slice(0, 100) + "...");
      console.log("[useOrganism] get_lineage raw result:", lineageResult);

      const parsedLineage = JSON.parse(lineageResult as string);
      console.log("[useOrganism] Parsed lineage:", parsedLineage);

      setCode(codeResult as string);
      setLineage(parsedLineage);
    } catch (err) {
      console.error("[useOrganism] Error fetching data:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch organism data");
    } finally {
      setLoading(false);
    }
  }, [address]);

  useEffect(() => {
    fetchData(true);
  }, [fetchData]);

  // refresh without showing full loading spinner
  const refresh = useCallback(() => {
    console.log("[useOrganism] Refresh triggered (silent)");
    fetchData(false);
  }, [fetchData]);

  return { code, lineage, loading, error, refresh };
}
