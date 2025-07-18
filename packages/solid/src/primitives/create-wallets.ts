import { walletsStore, connectedWalletsStore } from "../stores/wallets.js";
import { createConfig } from "./create-config.js";
import { createMemo } from "solid-js";

/**
 * Primitive for getting all available wallets.
 *
 * @returns Available wallets
 */
export function createWallets() {
  const config = createConfig();
  const wallets = walletsStore(config);
  return createMemo(() => wallets() ?? []);
}

/**
 * Primitive for getting all connected wallets.
 *
 * @returns Connected wallets
 */
export function createConnectedWallets() {
  const config = createConfig();
  return connectedWalletsStore(config);
}
