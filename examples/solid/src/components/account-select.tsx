import type { WalletAccount } from "@reactive-dot/core/wallets.js";
import { createConnectedWallets, createAccounts } from "@reactive-dot/solid";
import { type JSX, createSignal, Show, For } from "solid-js";

type AccountSelectProps = {
 children: (account: WalletAccount) => JSX.Element;
};

export function AccountSelect(props: AccountSelectProps) {
 const connectedWallets = createConnectedWallets();
 const accounts = createAccounts();

 const [selectedAccountIndex, setSelectedAccountIndex] = createSignal(0);
 const selectedAccount = () => {
   const index = selectedAccountIndex();
   return accounts()[index];
 };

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
           onChange={(e) => setSelectedAccountIndex(Number(e.target.value))}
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
       {(account) => props.children(account())}
     </Show>
   </div>
 );
}
