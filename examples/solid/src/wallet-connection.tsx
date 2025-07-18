import { pending } from "@reactive-dot/core";
import type { Wallet } from "@reactive-dot/core/wallets";
import {
  createConnectedWallets,
  createWalletConnector,
  createWalletDisconnector,
  createWallets,
} from "@reactive-dot/solid";
import { For, Show } from "solid-js";

export function WalletConnection() {
  const wallets = createWallets();

  return (
    <section>
      <header>
        <h3>Wallet connection</h3>
      </header>
      <article>
        <h4>Wallets</h4>
        <ul>
          <For each={wallets()}>
            {(wallet) => <WalletItem wallet={wallet} />}
          </For>
        </ul>
      </article>
    </section>
  );
}

type WalletItemProps = {
  wallet: Wallet;
};

function WalletItem(props: WalletItemProps) {
  const connectedWallets = createConnectedWallets();

  const [connectingState, connect] = createWalletConnector(() => props.wallet);
  const [disconnectingState, disconnect] = createWalletDisconnector(() => props.wallet);

  const isConnected = () => connectedWallets().includes(props.wallet);

  return (
    <li>
      {props.wallet.name}:{" "}
      <Show
        when={isConnected()}
        fallback={
          <button
            type="button"
            onClick={() => connect()}
            disabled={connectingState() === pending}
          >
            Connect<Show when={connectingState() === pending}>...</Show>
          </button>
        }
      >
        <button
          type="button"
          onClick={() => disconnect()}
          disabled={disconnectingState() === pending}
        >
          Disconnect<Show when={disconnectingState() === pending}>...</Show>
        </button>
      </Show>
    </li>
  );
}
