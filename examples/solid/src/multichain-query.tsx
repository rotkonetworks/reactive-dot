import { createChainId, createLazyLoadQuery } from "@reactive-dot/solid";
import { createMemo } from "solid-js";

export function MultichainQuery() {
  const chainId = createChainId();

  const assetHubChainId = createMemo(() => {
    switch (chainId()) {
      case "polkadot":
      case "polkadot_asset_hub":
      case "polkadot_people":
        return "polkadot_asset_hub";
      case "kusama":
      case "kusama_asset_hub":
        return "kusama_asset_hub";
      case "westend":
      case "westend_asset_hub":
        return "westend_asset_hub";
      default:
        return undefined;
    }
  });

  const queryResults = createLazyLoadQuery(() => [
    {
      chainId: undefined,
      query: (builder) => builder.storage("Paras", "Parachains"),
    },
    {
      chainId: assetHubChainId(),
      query: (builder) => builder.storage("ParachainInfo", "ParachainId"),
    },
  ]);

  const parachains = () => queryResults()?.[0];
  const assetHubParaId = () => queryResults()?.[1];

  return (
    <dl>
      <dt>Parachain IDs</dt>
      <dd>{parachains()?.join()}</dd>
      <dt>Asset Hub ID</dt>
      <dd>{assetHubParaId()?.toString()}</dd>
    </dl>
  );
}
