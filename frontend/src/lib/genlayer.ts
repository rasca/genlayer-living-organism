import { createClient, createAccount } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
import type { GenLayerClient } from "genlayer-js/types";

let clientInstance: GenLayerClient<typeof studionet> | null = null;

export function getClient(): GenLayerClient<typeof studionet> {
  if (!clientInstance) {
    const account = createAccount();
    console.log("[genlayer] Creating client for studionet");
    console.log("[genlayer] Account address:", account.address);
    clientInstance = createClient({
      chain: studionet,
      account,
    });
    console.log("[genlayer] Client created");
  }
  return clientInstance;
}

export interface Lineage {
  generation: number;
  parent: string;
  children: string[];
  address: string;
}
