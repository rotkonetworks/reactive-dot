import { createWallets } from "./create-_wallets.js";
import {
  idle,
  pending,
  type AsyncValue,
  type BaseError,
} from "@reactive-dot/core";
import { createSignal } from "solid-js";

export function createWalletsInitializer() {
  const _wallets = createWallets();

  const [state, setState] = createSignal<AsyncValue<true, BaseError>>(idle);

  const initialize = async () => {
    setState(pending);
    // Simple initialization - just mark as done
    setState(true);
  };

  return [state, initialize] as [
    state: typeof state,
    initialize: typeof initialize,
  ];
}
