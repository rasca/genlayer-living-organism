import { createClient, createAccount } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
import type { GenLayerClient } from "genlayer-js/types";

let clientInstance: GenLayerClient<typeof studionet> | null = null;

export function getClient(): GenLayerClient<typeof studionet> {
  if (!clientInstance) {
    const account = createAccount();
    clientInstance = createClient({
      chain: studionet,
      account,
    });
  }
  return clientInstance;
}

export interface Lineage {
  generation: number;
  parent: string;
  children: string[];
  address: string;
}
