"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { getClient, type Lineage } from "@/lib/genlayer";
import type { Address } from "genlayer-js/types";

interface OrganismData {
  code: string;
  lineage: Lineage;
  renderHtml: string;
  loading: boolean;
  deploying: boolean;
  error: string | null;
}

const MAX_DEPLOY_RETRIES = 30;
const DEPLOY_RETRY_INTERVAL = 3000;

export function useOrganism(address: string): OrganismData & { refresh: () => void } {
  const [code, setCode] = useState("");
  const [renderHtml, setRenderHtml] = useState("");
  const [lineage, setLineage] = useState<Lineage>({
    generation: 0,
    parent: "",
    children: [],
    address: "",
  });
  const [loading, setLoading] = useState(true);
  const [deploying, setDeploying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const retryRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchData = useCallback(async (showLoading = true) => {
    console.log("[useOrganism] Fetching data for:", address);
    if (showLoading) setLoading(true);
    setError(null);
    try {
      const client = getClient();
      const addr = address as Address;

      const codePromise = client.readContract({
        address: addr,
        functionName: "get_code",
        args: [],
      });

      const lineagePromise = client.readContract({
        address: addr,
        functionName: "get_lineage",
        args: [],
      });

      const renderPromise = client.readContract({
        address: addr,
        functionName: "render",
        args: [],
      }).catch(() => "");

      const [codeResult, lineageResult, renderResult] = await Promise.all([codePromise, lineagePromise, renderPromise]);

      const parsedLineage = JSON.parse(lineageResult as string);

      setCode(codeResult as string);
      setLineage(parsedLineage);
      setRenderHtml(renderResult as string);
      setDeploying(false);
      retryRef.current = 0;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const isNotFound = msg.includes("not found") || msg.includes("resource not found");

      if (isNotFound && retryRef.current < MAX_DEPLOY_RETRIES) {
        retryRef.current++;
        console.log(`[useOrganism] Contract not found, retrying (${retryRef.current}/${MAX_DEPLOY_RETRIES})...`);
        setDeploying(true);
        setLoading(false);
        setError(null);
        timerRef.current = setTimeout(() => fetchData(false), DEPLOY_RETRY_INTERVAL);
        return;
      }

      console.error("[useOrganism] Error fetching data:", err);
      setDeploying(false);
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [address]);

  useEffect(() => {
    retryRef.current = 0;
    fetchData(true);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [fetchData]);

  const refresh = useCallback(() => {
    console.log("[useOrganism] Refresh triggered (silent)");
    fetchData(false);
  }, [fetchData]);

  return { code, lineage, renderHtml, loading, deploying, error, refresh };
}
