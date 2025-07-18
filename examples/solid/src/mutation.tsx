import { AccountSelect } from "./account-select";
import { idle, MutationError, pending } from "@reactive-dot/core";
import { SignerProvider, createMutation } from "@reactive-dot/solid";
import { Binary } from "polkadot-api";
import { Match, Switch } from "solid-js";

export function Mutation() {
  return (
    <section>
      <header>
        <h3>Mutation</h3>
      </header>
      <AccountSelect>
        {(selectedAccount) => (
          <SignerProvider signer={selectedAccount().polkadotSigner}>
            <RemarkMutation />
          </SignerProvider>
        )}
      </AccountSelect>
    </section>
  );
}

function RemarkMutation() {
  const [remarkState, remark] = createMutation((tx) =>
    tx.System.remark({ remark: Binary.fromText("Hello from reactive-dot!") }),
  );

  return (
    <article>
      <h4>Remark</h4>
      <button type="button" onClick={() => remark()}>
        Hello
      </button>
      <p>
        <Switch>
          <Match when={remarkState() === idle}>
            {null}
          </Match>
          <Match when={remarkState() === pending}>
            Submitting transaction...
          </Match>
          <Match when={remarkState() instanceof MutationError}>
            Error submitting transaction
          </Match>
          <Match when={remarkState()}>
            {(state) => (
              <span>
                Submitted tx {state().txHash} is {state().type}
              </span>
            )}
          </Match>
        </Switch>
      </p>
    </article>
  );
}
