import { createStoreFamily } from "../utils/create-store-family.js";
import type { ChainId, Config } from "@reactive-dot/core";
import type { PolkadotAccount } from "@reactive-dot/core/wallets.js";
import { createSignal } from "solid-js";

export const accountsStore = createStoreFamily(
  (_config: Config, _chainId: ChainId | undefined) => {
    const [accounts] = createSignal<PolkadotAccount[]>([]);
    return accounts;
  },
  (_config, _chainId) => `${_config}:${_chainId}`,
);
