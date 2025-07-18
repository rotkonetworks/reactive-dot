import { createConfig } from "./create-config.js";
import { ChainIdContext } from "../contexts/chain.js";
import { createClient } from "./create-client.js";
import type { ChainHookOptions } from "./types.js";
import { BaseError, type ChainId } from "@reactive-dot/core";
import type { ChainDescriptorOf } from "@reactive-dot/core/internal.js";
import { createResource, useContext, createMemo } from "solid-js";
import type { TypedApi } from "polkadot-api";

/**
 * Primitive for getting Polkadot-API typed API.
 *
 * @param options - Additional options
 * @returns Polkadot-API typed API resource
 */
export function createTypedApi<TChainId extends ChainId | undefined>(
  options?: ChainHookOptions<TChainId>,
) {
  const config = createConfig();
  const contextChainId = useContext(ChainIdContext);
  const chainId = createMemo(() => options?.chainId ?? contextChainId);
  
  const client = createClient(options);
  
  const [typedApi] = createResource(
    () => {
      const id = chainId();
      const c = client();
      const cfg = config();
      if (!id || !c) return null;
      return { chainId: id, client: c, config: cfg };
    },
    async ({ chainId, client, config }) => {
      const chainConfig = config.chains[chainId];
      if (chainConfig === undefined) {
        throw new BaseError(`No config provided for chain ${chainId}`);
      }
      return client.getTypedApi(chainConfig.descriptor) as TypedApi<ChainDescriptorOf<TChainId>>;
    }
  );
  
  return typedApi;
}
