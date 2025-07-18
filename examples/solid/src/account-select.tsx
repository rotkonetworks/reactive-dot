import type { WalletAccount } from "@reactive-dot/core/wallets";
import { createConnectedWallets, createAccounts } from "@reactive-dot/solid";
import { type JSX, createSignal, Show, For, createMemo } from "solid-js";

type AccountSelectProps = {
  children: (account: () => WalletAccount) => JSX.Element;
};

export function AccountSelect(props: AccountSelectProps) {
  const connectedWallets = createConnectedWallets();
  const accounts = createAccounts();

  const [selectedAccountIndex, setSelectedAccountIndex] = createSignal(0);
  const selectedAccount = createMemo(() => {
    const index = selectedAccountIndex();
    return index !== undefined ? accounts()[index] : undefined;
  });

  return (
    <div>
      <Show
        when={connectedWallets().length > 0}
        fallback={<p>Please connect a wallet</p>}
      >
        <article>
          <h4>Signer</h4>
          <select
            value={selectedAccountIndex()}
            onChange={(event) =>
              setSelectedAccountIndex(Number(event.currentTarget.value))
            }
          >
            <For each={accounts()}>
              {(account, index) => (
                <option value={index()}>
                  {account.name ?? account.address}
                </option>
              )}
            </For>
          </select>
        </article>
      </Show>
      <Show when={selectedAccount()}>
        {props.children(() => selectedAccount()!)}
      </Show>
    </div>
  );
}
