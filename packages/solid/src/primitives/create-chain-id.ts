import { ChainIdContext } from "../contexts/chain.js";
import type { ChainHookOptions } from "./types.js";
import { createConfig } from "./create-config.js";
import { type ChainId, BaseError } from "@reactive-dot/core";
import { useContext, createMemo } from "solid-js";

/**
 * Primitive for getting all configured chain IDs.
 *
 * @returns All configured chain IDs
 */
export function createChainIds() {
  const config = createConfig();
  return createMemo(() => Object.keys(config.chains) as ChainId[]);
}

/**
 * Primitive for getting the current chain ID.
 *
 * @returns The current chain ID
 */
export function createChainId() {
  const chainId = useContext(ChainIdContext);

  if (chainId === undefined) {
    throw new BaseError("No chain ID provided");
  }

  return chainId as ChainId;
}

/**
 * @internal
 */
export function internal_createChainId<TOptionalChainId extends boolean = false>({
  optionalChainId = false as TOptionalChainId,
  ...options
}: ChainHookOptions & {
  optionalChainId?: TOptionalChainId;
} = {}) {
  const contextChainId = useContext(ChainIdContext);
  const chainId = options?.chainId ?? contextChainId;

  if (!optionalChainId && chainId === undefined) {
    throw new BaseError("No chain ID provided");
  }

  return chainId as TOptionalChainId extends false
    ? ChainId
    : ChainId | undefined;
}
