import { chainSpecDataStore } from "../stores/chain-spec.js";
import type { ChainHookOptions } from "./types.js";
import { internal_createChainId } from "./create-chain-id.js";
import { createConfig } from "./create-config.js";

/**
 * Primitive for fetching the [JSON-RPC spec](https://paritytech.github.io/json-rpc-interface-spec/api/chainSpec.html).
 *
 * @param options - Additional options
 * @returns The [JSON-RPC spec](https://paritytech.github.io/json-rpc-interface-spec/api/chainSpec.html)
 */
export function createChainSpecData(options?: ChainHookOptions) {
  const config = createConfig();
  const chainId = internal_createChainId(options);
  return chainSpecDataStore(config, chainId);
}
