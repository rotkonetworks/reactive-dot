import { createChainId, createLazyLoadQuery } from "@reactive-dot/solid";
import { createMemo, Show } from "solid-js";

export function MultichainQuery() {
  const chainId = createChainId();

  const assetHubChainId = createMemo(() => {
    switch (chainId) {
      case "polkadot":
        return "polkadot_asset_hub";
      case "kusama":
        return "kusama_asset_hub";
      case "westend":
        return "westend_asset_hub";
      default:
        return undefined;
    }
  });

  // Query for parachains
  const parachainsResult = createLazyLoadQuery(() => ({
    chainId: undefined,
    query: (builder) => builder.storage("Paras", "Parachains"),
  }));
  
  // Query for asset hub
  const assetHubResult = createLazyLoadQuery(() => {
    const hubId = assetHubChainId();
    if (!hubId) return null;
    
    return {
      chainId: hubId,
      query: (builder) => builder.storage("ParachainInfo", "ParachainId"),
    };
  });

  return (
    <section style={{ 
      background: "white", 
      padding: "20px", 
      "border-radius": "12px", 
      "box-shadow": "0 1px 3px rgba(0,0,0,0.1)" 
    }}>
      <h3>Cross-Chain Query <span class="live-indicator" /></h3>
      
      <article>
        <h4>Relay Chain</h4>
        <Show when={parachainsResult()} fallback={<p>Loading parachain data...</p>}>
          {() => {
            const parachains = parachainsResult();
            return (
              <>
                <p>
                  <strong>Active Parachains:</strong> {Array.isArray(parachains) ? parachains.length : 0}
                </p>
                <p style={{ "font-size": "12px", color: "#666" }}>
                  {Array.isArray(parachains) && parachains.length > 0 && (
                    <>
                      IDs: {parachains.slice(0, 5).join(", ")}
                      {parachains.length > 5 && ` +${parachains.length - 5} more`}
                    </>
                  )}
                </p>
              </>
            );
          }}
        </Show>
      </article>
      
      <Show when={assetHubChainId()}>
        <article>
          <h4>Asset Hub</h4>
          <Show when={assetHubResult()} fallback={<p>Loading asset hub data...</p>}>
            {() => {
              const paraId = assetHubResult();
              return (
                <>
                  <p>
                    <strong>Para ID:</strong> {paraId ? paraId.toString() : "N/A"}
                  </p>
                  <p style={{ "font-size": "12px", color: "#666" }}>
                    Connected to {chainId} relay chain
                  </p>
                </>
              );
            }}
          </Show>
        </article>
      </Show>
    </section>
  );
}
