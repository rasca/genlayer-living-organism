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

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const client = getClient();
      const addr = address as Address;

      const [codeResult, lineageResult] = await Promise.all([
        client.readContract({
          address: addr,
          functionName: "get_code",
          args: [],
        }),
        client.readContract({
          address: addr,
          functionName: "get_lineage",
          args: [],
        }),
      ]);

      setCode(codeResult as string);
      setLineage(JSON.parse(lineageResult as string));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch organism data");
    } finally {
      setLoading(false);
    }
  }, [address]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { code, lineage, loading, error, refresh: fetchData };
}
