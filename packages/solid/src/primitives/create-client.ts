import { createConfig } from "./create-config.js";
import { ChainIdContext } from "../contexts/chain.js";
import type { ChainHookOptions } from "./types.js";
import { type ChainId } from "@reactive-dot/core";
import { getClient } from "@reactive-dot/core/internal/actions.js";
import { createResource, useContext, createMemo } from "solid-js";

/**
 * Primitive for getting Polkadot-API client
 *
 * @param options - Additional options
 * @returns Polkadot-API client resource
 */
export function createClient<TChainId extends ChainId | undefined>(
  options?: ChainHookOptions<TChainId>,
) {
  const config = createConfig();
  const contextChainId = useContext(ChainIdContext);
  
  const chainId = createMemo(() => options?.chainId ?? contextChainId);
  
  const [client] = createResource(
    () => {
      const id = chainId();
      const cfg = config();
      if (!id) return null;
      return { config: cfg, chainId: id };
    },
    async ({ config, chainId }) => {
      return getClient(config, chainId);
    }
  );
  
  return client;
}
