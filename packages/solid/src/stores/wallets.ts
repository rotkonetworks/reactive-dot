import { createStoreFamily } from "../utils/create-store-family.js";
import type { Config } from "@reactive-dot/core";
import type { Wallet } from "@reactive-dot/core/wallets.js";
import { createSignal } from "solid-js";

// For now, let's create a simple implementation without the missing functions
export const walletsStore = createStoreFamily((_config: Config) => {
  const [wallets] = createSignal<Wallet[]>(_config.wallets || []);
  return wallets;
});

export const connectedWalletsStore = createStoreFamily((_config: Config) => {
  const [connectedWallets] = createSignal<Wallet[]>([]);
  return connectedWallets;
});
