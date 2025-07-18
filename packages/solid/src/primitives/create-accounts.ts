import { accountsStore } from "../stores/accounts.js";
import type { ChainHookOptions } from "./types.js";
import { internal_createChainId } from "./create-chain-id.js";
import { createConfig } from "./create-config.js";

/**
 * Primitive for getting currently connected accounts.
 *
 * @param options - Additional options
 * @returns The currently connected accounts
 */
export function createAccounts(options?: ChainHookOptions) {
  const config = createConfig();
  const chainId = internal_createChainId({ ...options, optionalChainId: true });
  return accountsStore(config, chainId);
}
