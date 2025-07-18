import { config } from "./config";
import { WalletConnection } from "./components/wallet-connection";
import { Query } from "./components/query";
import { Mutation } from "./components/mutation";
import { MultichainQuery } from "./components/multichain-query";
import { RealtimeStats } from "./components/realtime-stats";
import { ToastContainer, showToast } from "./utils/toast";
import { MutationError, pending } from "@reactive-dot/core";
import {
  ChainProvider,
  ReactiveDotProvider,
  createMutationEffect,
} from "@reactive-dot/solid";
import { Suspense, ErrorBoundary, For, createSignal } from "solid-js";

const chains = [
  { id: "polkadot", name: "Polkadot" },
  { id: "kusama", name: "Kusama" },
  { id: "westend", name: "Westend" },
] as const;

export function App() {
  const [selectedChain, setSelectedChain] = createSignal<string>("polkadot");

  return (
    <ReactiveDotProvider config={config}>
      <MutationListener />
      <div style={{ "max-width": "1200px", margin: "0 auto", padding: "20px" }}>
        <h1>⚡ ReactiveDOT Solid.js Example</h1>
        <p style={{ color: "#666" }}>
          Experience the power of fine-grained reactivity with Solid.js
        </p>
        
        {/* Chain Selector - Solid's reactive updates */}
        <div style={{ margin: "20px 0" }}>
          <label>
            Select Chain: 
            <select 
              value={selectedChain()} 
              onChange={(e) => setSelectedChain(e.currentTarget.value)}
              style={{ "margin-left": "10px" }}
            >
              <For each={chains}>
                {(chain) => <option value={chain.id}>{chain.name}</option>}
              </For>
            </select>
          </label>
        </div>

        <ErrorBoundary
          fallback={(err) => (
            <div style={{ padding: "20px", background: "#fee", "border-radius": "8px" }}>
              <h2>Error: {err.message}</h2>
              <button onClick={() => window.location.reload()}>Reload</button>
            </div>
          )}
        >
          <Suspense fallback={<div>Loading wallet connection...</div>}>
            <WalletConnection />
          </Suspense>

          {/* Dynamic chain switching - no re-renders, just reactive updates */}
          <ChainProvider chainId={selectedChain()}>
            <Suspense 
              fallback={
                <div style={{ padding: "20px", background: "#f0f0f0", "border-radius": "8px" }}>
                  <h2>Loading {chains.find(c => c.id === selectedChain())?.name}...</h2>
                </div>
              }
            >
              <h2>{chains.find(c => c.id === selectedChain())?.name} Network</h2>
              
              {/* Realtime stats showcase Solid's efficiency */}
              <RealtimeStats />
              
              <div style={{ display: "grid", "grid-template-columns": "1fr 1fr", gap: "20px" }}>
                <Query />
                <MultichainQuery />
              </div>
              
              <Mutation />
            </Suspense>
          </ChainProvider>
        </ErrorBoundary>
      </div>
      <ToastContainer />
    </ReactiveDotProvider>
  );
}

function MutationListener() {
  createMutationEffect((event) => {
    if (event.value === pending) {
      showToast("Submitting transaction...", "info", event.id);
      return;
    }

    if (event.value instanceof MutationError) {
      showToast("Failed to submit transaction", "error", event.id);
      return;
    }

    switch (event.value.type) {
      case "finalized":
        if (event.value.ok) {
          showToast("Transaction submitted successfully", "success", event.id);
        } else {
          showToast("Transaction failed", "error", event.id);
        }
        break;
      default:
        showToast("Transaction pending...", "info", event.id);
    }
  });

  return null;
}
