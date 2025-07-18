import { createStoreFamily } from "../utils/create-store-family.js";
import { clientStore } from "./client.js";
import { BaseError, type ChainId, type Config } from "@reactive-dot/core";
import { createResource } from "solid-js";

export const typedApiStore = createStoreFamily(
  (config: Config, chainId: ChainId) => {
    const client = clientStore(config, chainId);
    
    const [typedApi] = createResource(
      () => client(),
      async (client) => {
        const chainConfig = config.chains[chainId];

        if (chainConfig === undefined) {
          throw new BaseError(`No config provided for chain ${chainId}`);
        }

        return client.getTypedApi(chainConfig.descriptor);
      }
    );

    return typedApi;
  },
  (config, chainId) => `${config}:${chainId}`,
);
