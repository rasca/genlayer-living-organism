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

      // Get child address from children list
      let childAddr: string | null = null;
      try {
        const children = await client.readContract({
          address: address as Address,
          functionName: "get_children",
          args: [],
        }) as string[];
        if (children && children.length > 0) {
          childAddr = children[children.length - 1];
        }
      } catch (e) {
        console.warn("[useEvolve] Could not fetch children:", e);
      }

      console.log("[useEvolve] Child address from get_children:", childAddr);

      // Wait for the child's triggered deploy transaction to be ACCEPTED
      const triggeredTxs = (receipt as Record<string, unknown>).triggered_transactions as string[] | undefined;
      if (triggeredTxs && triggeredTxs.length > 0) {
        console.log("[useEvolve] Waiting for child deploy tx:", triggeredTxs[0]);
        try {
          await client.waitForTransactionReceipt({
            hash: triggeredTxs[0] as TransactionHash,
            status: TransactionStatus.ACCEPTED,
            retries: 200,
          });
          console.log("[useEvolve] Child deploy tx accepted");
        } catch (e) {
          console.warn("[useEvolve] Could not wait for child deploy tx:", e);
        }
      }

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
