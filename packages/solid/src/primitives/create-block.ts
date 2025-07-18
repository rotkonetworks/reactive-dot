import { finalizedBlockStore, bestBlockStore } from "../stores/block.js";
import type { ChainHookOptions } from "./types.js";
import { internal_createChainId } from "./create-chain-id.js";
import { createConfig } from "./create-config.js";

/**
 * Primitive for fetching information about the latest block.
 *
 * @param tag - Which block to target
 * @param options - Additional options
 * @returns The latest finalized or best block
 */
export function createBlock(
  tag: "best" | "finalized" = "finalized",
  options?: ChainHookOptions,
) {
  const config = createConfig();
  const chainId = internal_createChainId(options);

  return tag === "finalized"
    ? finalizedBlockStore(config, chainId)
    : bestBlockStore(config, chainId);
}
