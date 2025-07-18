import type { ChainHookOptions, QueryArgument, QueryOptions } from "./types.js";
import { createConfig } from "./create-config.js";
import { createQueryOptions } from "./create-query-options.js";
import { type ChainId } from "@reactive-dot/core";

/**
 * Primitive for refreshing cached query.
 *
 * @param query - The function to create the query
 * @param options - Additional options
 * @returns The function to refresh the query
 */
export function createQueryRefresher<
  TChainId extends ChainId | undefined,
  TQuery extends QueryArgument<TChainId>,
>(query: () => TQuery, options?: ChainHookOptions<TChainId>): () => void;
/**
 * Primitive for refreshing cached query.
 *
 * @param options - The query options
 * @returns The function to refresh the query
 */
export function createQueryRefresher<
  TChainIds extends Array<ChainId | undefined>,
  const TOptions extends {
    [P in keyof TChainIds]: QueryOptions<TChainIds[P]>;
  },
>(
  options: () => TOptions & {
    [P in keyof TChainIds]: QueryOptions<TChainIds[P]>;
  },
): () => void;
/**
 * Primitive for refreshing cached query.
 *
 * @param query - The function to create the query
 * @param options - Additional options
 * @returns The function to refresh the query
 */
export function createQueryRefresher(
  queryOrOptions: () => // eslint-disable-next-line @typescript-eslint/no-explicit-any
  | QueryArgument<any>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    | Array<ChainHookOptions<any> & { query: QueryArgument<any> }>,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mayBeOptions?: ChainHookOptions<any>,
) {
  const _config = createConfig();
  const options = createQueryOptions(
    // @ts-expect-error complex overload
    queryOrOptions,
    mayBeOptions,
  );

  const refresh = () => {
    // TODO: Implement refresh logic for store family
    // This would invalidate the cache and trigger re-fetch
    const opts = options();
    opts.forEach(({ chainId, query }) => {
      if (query) {
        // Trigger refresh by updating a signal/store
        console.log("Refreshing query for chain", chainId);
      }
    });
  };

  return refresh;
}
