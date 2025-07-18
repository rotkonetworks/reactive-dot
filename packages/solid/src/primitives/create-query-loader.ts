import type { ChainHookOptions } from "./types.js";
import { internal_createChainId } from "./create-chain-id.js";
import { createConfig } from "./create-config.js";
import { queryPayloadStore } from "../stores/query.js";
import { type ChainId, Query } from "@reactive-dot/core";
import type {
  ChainDescriptorOf,
  QueryInstruction,
} from "@reactive-dot/core/internal.js";

/**
 * Primitive for loading queries without suspending.
 *
 * @returns The function to load queries
 */
export function createQueryLoader() {
  const config = createConfig();
  const chainId = internal_createChainId();

  const loadQuery = <
    TChainId extends ChainId | undefined,
    TQuery extends (
      query: Query<[], ChainDescriptorOf<TChainId>>,
    ) => Query<QueryInstruction[], ChainDescriptorOf<TChainId>>
  >(
    builder: TQuery,
    options?: ChainHookOptions<TChainId>,
  ) => {
    const query = builder(new Query());

    // Trigger the query store to start loading
    queryPayloadStore(config, [
      {
        query,
        chainId: options?.chainId ?? chainId,
      },
    ]);
  };

  return loadQuery;
}
