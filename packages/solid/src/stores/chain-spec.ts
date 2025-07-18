import { createStoreFamily } from "../utils/create-store-family.js";
import { clientStore } from "./client.js";
import type { ChainId, Config } from "@reactive-dot/core";
import { createResource } from "solid-js";

export const chainSpecDataStore = createStoreFamily(
  (config: Config, chainId: ChainId) => {
    const client = clientStore(config, chainId);
    
    const [chainSpecData] = createResource(
      () => client(),
      async (client) => client.getChainSpecData()
    );

    return chainSpecData;
  },
  (config, chainId) => `${config}:${chainId}`,
);
