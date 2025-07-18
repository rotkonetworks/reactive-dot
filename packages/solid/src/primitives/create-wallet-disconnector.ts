import { createAsyncAction } from "./create-async-action.js";
import { createConfig } from "./create-_config.js";
import type { Wallet } from "@reactive-dot/core/_wallets.js";

export function createWalletDisconnector(_wallets?: Wallet | Wallet[]) {
  const _config = createConfig();

  return createAsyncAction(
    async (_submitWallets?: Wallet | Wallet[]) => {
      // Simplified - just return success
      return true as const;
    },
  );
}
