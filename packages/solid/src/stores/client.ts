import { createStoreFamily } from "../utils/create-store-family.js";
import type { ChainId, Config } from "@reactive-dot/core";
import { BaseError } from "@reactive-dot/core";
import { getClient } from "@reactive-dot/core/internal/actions.js";
import { createResource } from "solid-js";

export const clientStore = createStoreFamily(
  (config: Config, chainId: ChainId) => {
    const [client] = createResource(async () => {
      const chainConfig = config.chains[chainId];

      if (chainConfig === undefined) {
        throw new BaseError(`No config provided for ${chainId}`);
      }

      return getClient(chainConfig);
    });

    return client;
  },
  (config, chainId) => `${config}:${chainId}`,
);
