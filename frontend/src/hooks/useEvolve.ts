"use client";

import { useState } from "react";
import { getClient } from "@/lib/genlayer";
import type { Address, TransactionHash } from "genlayer-js/types";
import { TransactionStatus } from "genlayer-js/types";

interface EvolveState {
  evolving: boolean;
  childAddress: string | null;
  error: string | null;
}

export function useEvolve(address: string) {
  const [state, setState] = useState<EvolveState>({
    evolving: false,
    childAddress: null,
    error: null,
  });

  async function evolve(suggestion: string = "") {
    console.log("[useEvolve] Starting evolution for:", address);
    console.log("[useEvolve] Suggestion:", suggestion || "(none)");
    setState({ evolving: true, childAddress: null, error: null });

    try {
      const client = getClient();

      console.log("[useEvolve] Sending writeContract...");
      const txHash = await client.writeContract({
        address: address as Address,
        functionName: "evolve",
        args: [suggestion],
        value: 0n,
      });
      console.log("[useEvolve] Transaction hash:", txHash);

      console.log("[useEvolve] Waiting for receipt (ACCEPTED)...");
      const receipt = await client.waitForTransactionReceipt({
        hash: txHash as TransactionHash,
        status: TransactionStatus.ACCEPTED,
        retries: 200,
      });
      console.log("[useEvolve] Receipt received:");
      console.log("[useEvolve]   status:", receipt.status);
      console.log("[useEvolve]   statusName:", receipt.statusName);
      console.log("[useEvolve]   result:", receipt.result);
      console.log("[useEvolve]   resultName:", receipt.resultName);
      console.log("[useEvolve]   data:", JSON.stringify(receipt.data, null, 2));
      console.log("[useEvolve]   txData:", receipt.txData);
      console.log("[useEvolve]   txDataDecoded:", JSON.stringify(receipt.txDataDecoded, null, 2));
      console.log("[useEvolve]   Full receipt:", JSON.stringify(receipt, null, 2));

      const statusOk =
        receipt.status === 5 ||
        receipt.status === 6 ||
        receipt.statusName === "ACCEPTED" ||
        receipt.statusName === "FINALIZED";

      if (!statusOk) {
        console.error("[useEvolve] Transaction not accepted. Status:", receipt.status, receipt.statusName);
        throw new Error(`Evolution transaction failed (status: ${receipt.statusName ?? receipt.status})`);
      }

      // Try multiple paths to find the child address in the receipt
      const childAddr =
        (receipt.data?.result as string) ??
        (receipt.data?.contract_address as string) ??
        null;

      console.log("[useEvolve] Extracted child address:", childAddr);

      setState({ evolving: false, childAddress: childAddr, error: null });
      return childAddr;
    } catch (err) {
      console.error("[useEvolve] Error:", err);
      setState({
        evolving: false,
        childAddress: null,
        error: err instanceof Error ? err.message : "Evolution failed",
      });
      return null;
    }
  }

  return { ...state, evolve };
}
