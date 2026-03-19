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
    setState({ evolving: true, childAddress: null, error: null });
    try {
      const client = getClient();
      const txHash = await client.writeContract({
        address: address as Address,
        functionName: "evolve",
        args: [suggestion],
        value: 0n,
      });

      const receipt = await client.waitForTransactionReceipt({
        hash: txHash as TransactionHash,
        status: TransactionStatus.ACCEPTED,
        retries: 200,
      });

      if (
        receipt.status !== 5 &&
        receipt.status !== 6 &&
        receipt.statusName !== "ACCEPTED" &&
        receipt.statusName !== "FINALIZED"
      ) {
        throw new Error("Evolution transaction failed");
      }

      // The return value from evolve() is the child address
      const childAddr = receipt.data?.result as string | undefined;
      setState({ evolving: false, childAddress: childAddr ?? null, error: null });
      return childAddr;
    } catch (err) {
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
