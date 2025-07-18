import type { PolkadotAccount } from "@reactive-dot/core/wallets.js";
import {
  QueryRenderer,
  createAccounts,
  createBlock,
  createLazyLoadQuery,
  createNativeTokenAmountFromPlanck,
  createSpendableBalance,
} from "@reactive-dot/solid";
import { formatDistance } from "date-fns";
import { Suspense, For, Show, createSignal, createMemo } from "solid-js";

export function Query() {
  const _block = createBlock();
  const [showDetails, setShowDetails] = createSignal(false);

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

  // Use createMemo for derived values
  const bondingDurationMs = createMemo(() => {
    const result = queryResult();
    if (!result || !Array.isArray(result)) return 0;
    
    const [expectedBlockTime, epochDuration, sessionsPerEra, bondingDuration] = result;
    return Number(expectedBlockTime || 0) * Number(epochDuration || 0) * (sessionsPerEra || 0) * (bondingDuration || 0);
  });

  const nativeTokenAmountFromPlanck = createNativeTokenAmountFromPlanck();

  return (
    <section style={{ background: "white", padding: "20px", "border-radius": "12px", "box-shadow": "0 1px 3px rgba(0,0,0,0.1)" }}>
      <header style={{ display: "flex", "justify-content": "space-between", "align-items": "center" }}>
        <h3>Chain Query</h3>
        <button onClick={() => setShowDetails(!showDetails())}>
          {showDetails() ? "Hide" : "Show"} Details
        </button>
      </header>
      
      <Show when={queryResult()} fallback={<p>Loading chain data...</p>}>
        {() => {
          const result = queryResult();
          if (!result || !Array.isArray(result)) return null;
          
          const [
            _expectedBlockTime,
            _epochDuration,
            _sessionsPerEra,
            _bondingDuration,
            timestamp,
            totalIssuance,
            activeEra,
            totalValueLocked,
            poolMetadatum,
          ] = result;

          return (
            <>
              <article>
                <h4>Network Overview</h4>
                <dl>
                  <dt>Current Time</dt>
                  <dd>{timestamp ? new Date(Number(timestamp)).toLocaleString() : "N/A"}</dd>
                  
                  <dt>Active Era</dt>
                  <dd>{activeEra?.index || "N/A"}</dd>
                  
                  <dt>Total Issuance</dt>
                  <dd>{totalIssuance ? nativeTokenAmountFromPlanck(totalIssuance).toLocaleString() : "N/A"}</dd>
                </dl>
              </article>

              <Show when={showDetails()}>
                <article>
                  <h4>Staking Details</h4>
                  <dl>
                    <dt>Bonding Duration</dt>
                    <dd>{bondingDurationMs() > 0 ? formatDistance(0, bondingDurationMs()) : "N/A"}</dd>
                    
                    <dt>Total Value Locked</dt>
                    <dd>{totalValueLocked ? nativeTokenAmountFromPlanck(totalValueLocked).toLocaleString() : "N/A"}</dd>
                  </dl>
                  
                  <Show when={activeEra}>
                    <p>
                      <strong>Total Staked in Era:</strong>{" "}
                      <Suspense fallback="Loading...">
                        <QueryRenderer
                          query={(builder) =>
                            builder.storage("Staking", "ErasTotalStake", [activeEra.index])
                          }
                        >
                          {(totalStaked) => 
                            totalStaked() ? nativeTokenAmountFromPlanck(totalStaked()).toLocaleString() : "N/A"
                          }
                        </QueryRenderer>
                      </Suspense>
                    </p>
                  </Show>
                </article>

                <article>
                  <h4>Nomination Pools</h4>
                  <For each={poolMetadatum?.slice(0, 3) || []}>
                    {(metadata, index) => (
                      <p>
                        <strong>Pool {index() + 1}:</strong> {metadata.asText()}
                      </p>
                    )}
                  </For>
                </article>
              </Show>

              <SpendableBalances />
            </>
          );
        }}
      </Show>
    </section>
  );
}

function SpendableBalances() {
  const accounts = createAccounts();
  const [showAll, setShowAll] = createSignal(false);

  const displayedAccounts = createMemo(() => {
    const all = accounts();
    return showAll() ? all : all.slice(0, 3);
  });

  return (
    <Show
      when={accounts().length > 0}
      fallback={
        <article>
          <h4>Account Balances</h4>
          <p style={{ color: "#666" }}>Connect a wallet to see balances</p>
        </article>
      }
    >
      <article>
        <h4>Account Balances</h4>
        <ul style={{ "list-style": "none", padding: 0 }}>
          <For each={displayedAccounts()}>
            {(account) => <SpendableBalance account={account} />}
          </For>
        </ul>
        <Show when={accounts().length > 3}>
          <button onClick={() => setShowAll(!showAll())}>
            {showAll() ? "Show Less" : `Show All (${accounts().length})`}
          </button>
        </Show>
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
    <li style={{ 
      display: "flex", 
      "justify-content": "space-between", 
      padding: "8px 0",
      "border-bottom": "1px solid #eee"
    }}>
      <span style={{ "font-family": "monospace", "font-size": "12px" }}>
        {props.account.name || `${props.account.address.slice(0, 6)}...${props.account.address.slice(-4)}`}
      </span>
      <strong>{balance()?.toLocaleString() ?? "..."}</strong>
    </li>
  );
}
