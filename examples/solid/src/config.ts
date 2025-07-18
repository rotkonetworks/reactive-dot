import * as descriptors from "@polkadot-api/descriptors";
import { defineConfig } from "@reactive-dot/core";
import { getWsProvider } from "polkadot-api/ws-provider/web";

export const config = defineConfig({
  chains: {
    polkadot: {
      descriptor: descriptors.polkadot,
      provider: () => getWsProvider("wss://rpc.polkadot.io"),
    },
  },
});
