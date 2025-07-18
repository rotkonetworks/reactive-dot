import type { PolkadotAccount } from "@reactive-dot/core/wallets";
import {
  QueryRenderer,
  createAccounts,
  createBlock,
  createLazyLoadQuery,
  createNativeTokenAmountFromPlanck,
  createSpendableBalance,
} from "@reactive-dot/solid";
import { formatDistance } from "date-fns";
import { Suspense, For, Show, createSignal, startTransition } from "solid-js";

export function Query() {
  const block = createBlock();

  const queryResult = createLazyLoadQuery((builder) =>
    builder
      .constant("Babe", "ExpectedBlockTime")
      .constant("Babe", "EpochDuration")
      .constant("Staking", "SessionsPerEra")
      .constant("Staking", "BondingDuration")
      .storage("Timestamp", "Now")
      .storage("Balances", "TotalIssuance")
      .storage("Staking", "ActiveEra")
      .storage("NominationPools", "TotalValueLocked")
      .storages("NominationPools", "Metadata", [[0], [1], [2], [3], [4]]),
  );

  const [
    expectedBlockTime,
    epochDuration,
    sessionsPerEra,
    bondingDuration,
    timestamp,
    totalIssuance,
    activeEra,
    totalValueLocked,
    poolMetadatum,
  ] = () => queryResult() ?? [];

  const bondingDurationMs = () =>
    Number(expectedBlockTime() ?? 0) *
    Number(epochDuration() ?? 0) *
    (sessionsPerEra() ?? 0) *
    (bondingDuration() ?? 0);

  const nativeTokenAmountFromPlanck = createNativeTokenAmountFromPlanck();

  return (
    <section>
      <header>
        <h3>Query</h3>
      </header>
      <article>
        <h4>Current block</h4>
        <p>
          {block()?.number} @ {timestamp() && new Date(Number(timestamp())).toLocaleString()}
        </p>
      </article>
      <article>
        <h4>Active era</h4>
        <p>{activeEra()?.index}</p>
      </article>
      <article>
        <h4>Total issuance</h4>
        <p>{totalIssuance() && nativeTokenAmountFromPlanck(totalIssuance()!).toLocaleString()}</p>
      </article>
      <article>
        <h4>Bonding duration</h4>
        <p>{bondingDurationMs() > 0 && formatDistance(0, bondingDurationMs())}</p>
      </article>
      <Show when={activeEra()}>
        <article>
          <h4>Total value staked</h4>
          <p>
            <Suspense fallback="...">
              <QueryRenderer
                query={(builder) =>
                  builder.storage("Staking", "ErasTotalStake", [
                    activeEra()!.index,
                  ])
                }
              >
                {(totalStaked) =>
                  nativeTokenAmountFromPlanck(totalStaked()).toLocaleString()
                }
              </QueryRenderer>
            </Suspense>
          </p>
        </article>
      </Show>
      <article>
        <h4>Total value locked in nomination Pools</h4>
        <p>
          {totalValueLocked() && nativeTokenAmountFromPlanck(totalValueLocked()!).toLocaleString()}
        </p>
      </article>
      <article>
        <h4>First 4 pools</h4>
        <For each={poolMetadatum()}>
          {(metadata) => <p>{metadata.asText()}</p>}
        </For>
      </article>
      <SpendableBalances />
      <PendingPoolRewards />
    </section>
  );
}

function SpendableBalances() {
  const accounts = createAccounts();

  return (
    <Show
      when={accounts().length > 0}
      fallback={
        <article>
          <h4>Balances</h4>
          <p>Please connect accounts to see balances</p>
        </article>
      }
    >
      <article>
        <h4>Spendable balances</h4>
        <ul>
          <For each={accounts()}>
            {(account) => (
              <SpendableBalance account={account} />
            )}
          </For>
        </ul>
      </article>
    </Show>
  );
}

type SpendableBalanceProps = {
  account: PolkadotAccount;
};

function SpendableBalance(props: SpendableBalanceProps) {
  const balance = createSpendableBalance(() => props.account.address);
  
  return (
    <li>
      {props.account.name ?? props.account.address}:{" "}
      {balance()?.toLocaleString() ?? "..."}
    </li>
  );
}

function PendingPoolRewards() {
  const accounts = createAccounts();

  const [fetchCount, setFetchCount] = createSignal(0);
  const [isPending, setIsPending] = createSignal(false);

  const refreshPendingRewards = () => {
    setIsPending(true);
    startTransition(() => {
      setFetchCount((count) => count + 1);
      setIsPending(false);
    });
  };

  const pendingRewards = createLazyLoadQuery(
    () => (builder) =>
      builder.runtimeApis(
        "NominationPoolsApi",
        "pending_rewards",
        accounts().map((account) => [account.address] as const),
      ),
    { fetchKey: fetchCount },
  );

  return (
    <Show
      when={accounts().length > 0}
      fallback={
        <article>
          <h4>Pending rewards</h4>
          <p>Please connect accounts to see pending rewards</p>
        </article>
      }
    >
      <article>
        <h4>Pending rewards</h4>
        <button type="button" onClick={refreshPendingRewards}>
          {isPending() ? "Refreshing..." : "Refresh"}
        </button>
        <ul>
          <For each={pendingRewards() ?? []}>
            {(rewards, index) => (
              <PendingRewards
                account={accounts()[index()]!}
                rewards={rewards}
              />
            )}
          </For>
        </ul>
      </article>
    </Show>
  );
}

type PendingRewardsProps = {
  account: PolkadotAccount;
  rewards: bigint;
};

function PendingRewards(props: PendingRewardsProps) {
  const nativeTokenAmountFromPlanck = createNativeTokenAmountFromPlanck();
  
  return (
    <li>
      {props.account.name ?? props.account.address}:{" "}
      {nativeTokenAmountFromPlanck(props.rewards).toLocaleString()}
    </li>
  );
}
