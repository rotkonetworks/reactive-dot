import { AccountSelect } from "./account-select.js";
import { flipper, psp22 } from "./config.js";
import { pending } from "@reactive-dot/core";
import {
  SignerProvider,
  createContractMutation,
  createLazyLoadQuery,
} from "@reactive-dot/solid";
import { createEffect, createSignal, startTransition, Show } from "solid-js";

export function Contracts() {
  return (
    <section>
      <Psp22TokenInfo address="0xE7Fc69D1cE67F2902845F5Ffd2b454597ded5547" />
      <Flipper address="0x4522Ead38243CA6C50F47f1CbEE46c9d8735255A" />
    </section>
  );
}

type ContractProps = {
  address: string;
};

function Psp22TokenInfo(props: ContractProps) {
  const queryResult = createLazyLoadQuery((builder) =>
    builder
      .storage("Timestamp", "Now")
      .contract(psp22, props.address, (builder) =>
        builder
          .message("PSP22Metadata::token_name")
          .message("PSP22Metadata::token_decimals")
          .message("PSP22Metadata::token_symbol")
          .message("PSP22::total_supply"),
      ),
  );

  const timestamp = () => queryResult()?.[0];
  const [tokenName, tokenDecimals, tokenSymbol, totalSupply] = () => queryResult()?.[1] ?? [];

  return (
    <article>
      <h3>PSP22</h3>
      <dl>
        <dt>Timestamp</dt>
        <dd>{timestamp() && new Date(Number(timestamp())).toLocaleString()}</dd>

        <dt>Token name</dt>
        <dd>{tokenName() ?? "N/A"}</dd>

        <dt>Token symbol</dt>
        <dd>{tokenSymbol()}</dd>

        <dt>Token decimals</dt>
        <dd>{tokenDecimals()}</dd>

        <dt>Total supply</dt>
        <dd>{totalSupply()?.toLocaleString()}</dd>
      </dl>
    </article>
  );
}

function Flipper(props: ContractProps) {
  const [inTransition, setInTransition] = createSignal(false);
  const [fetchKey, setFetchKey] = createSignal(0);

  const flipped = createLazyLoadQuery(
    () => (builder) =>
      builder.contract(flipper, props.address, (builder) => builder.message("get")),
    { fetchKey },
  );

  return (
    <article>
      <h3>Flipper</h3>
      <p>
        Flipped: {flipped() ? "true" : "false"} <Show when={inTransition()}>(updating)</Show>
      </p>
      <AccountSelect>
        {(selectedAccount) => (
          <SignerProvider signer={selectedAccount().polkadotSigner}>
            <Flip
              address={props.address}
              onFlipped={() => {
                setInTransition(true);
                startTransition(() => {
                  setFetchKey((count) => count + 1);
                  setInTransition(false);
                });
              }}
            />
          </SignerProvider>
        )}
      </AccountSelect>
    </article>
  );
}

type FlipProps = ContractProps & {
  onFlipped: () => void;
};

function Flip(props: FlipProps) {
  const [flipStatus, flip] = createContractMutation((mutate) =>
    mutate(flipper, props.address, "flip"),
  );

  createEffect(() => {
    const status = flipStatus();
    if (
      typeof status !== "symbol" &&
      !(status instanceof Error) &&
      status.type === "finalized"
    ) {
      props.onFlipped();
    }
  });

  return (
    <button
      type="button"
      onClick={() => flip()}
      disabled={flipStatus() === pending}
    >
      {flipStatus() === pending ? "Flipping" : "Flip"}
    </button>
  );
}
