"use client";

import { useState } from "react";
import { getClient } from "@/lib/genlayer";
import type { Address, TransactionHash, CalldataEncodable } from "genlayer-js/types";
import { TransactionStatus } from "genlayer-js/types";

interface CallState {
  calling: boolean;
  result: unknown | null;
  error: string | null;
}

export function useCallMethod(address: string) {
  const [state, setState] = useState<CallState>({
    calling: false,
    result: null,
    error: null,
  });

  async function callView(functionName: string, args: CalldataEncodable[]) {
    console.log(`[useCallMethod] Reading ${functionName} with args:`, args);
    setState({ calling: true, result: null, error: null });
    try {
      const client = getClient();
      const result = await client.readContract({
        address: address as Address,
        functionName,
        args,
      });
      console.log(`[useCallMethod] ${functionName} result:`, result);
      setState({ calling: false, result, error: null });
      return result;
    } catch (err) {
      console.error(`[useCallMethod] ${functionName} error:`, err);
      const msg = err instanceof Error ? err.message : "Call failed";
      setState({ calling: false, result: null, error: msg });
      return null;
    }
  }

  async function callWrite(functionName: string, args: CalldataEncodable[]) {
    console.log(`[useCallMethod] Writing ${functionName} with args:`, args);
    setState({ calling: true, result: null, error: null });
    try {
      const client = getClient();
      const txHash = await client.writeContract({
        address: address as Address,
        functionName,
        args,
        value: 0n,
      });
      console.log(`[useCallMethod] ${functionName} tx hash:`, txHash);

      console.log(`[useCallMethod] Waiting for receipt...`);
      const receipt = await client.waitForTransactionReceipt({
        hash: txHash as TransactionHash,
        status: TransactionStatus.ACCEPTED,
        retries: 200,
      });
      console.log(`[useCallMethod] ${functionName} receipt:`, JSON.stringify(receipt, null, 2));

      const statusOk =
        receipt.status === 5 ||
        receipt.status === 6 ||
        receipt.statusName === "ACCEPTED" ||
        receipt.statusName === "FINALIZED";

      if (!statusOk) {
        throw new Error(`Transaction failed (status: ${receipt.statusName ?? receipt.status})`);
      }

      const result = {
        status: receipt.statusName ?? receipt.status,
        txHash,
        data: receipt.data,
      };
      setState({ calling: false, result, error: null });
      return result;
    } catch (err) {
      console.error(`[useCallMethod] ${functionName} error:`, err);
      const msg = err instanceof Error ? err.message : "Call failed";
      setState({ calling: false, result: null, error: msg });
      return null;
    }
  }

  return { ...state, callView, callWrite };
}
