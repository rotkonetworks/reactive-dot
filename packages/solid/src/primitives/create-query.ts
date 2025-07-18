import { ChainIdContext } from "../contexts/chain.js";
import type {
  ChainHookOptions,
  InferQueryArgumentResult,
  QueryArgument,
  QueryOptions,
} from "./types.js";
import { createConfig } from "./create-config.js";
import { createTypedApi } from "./create-typed-api.js";
import { createInkClient } from "./create-ink-client.js";
import {
  type ChainId,
  type Config,
  idle,
  type Query,
} from "@reactive-dot/core";
import {
  type InkQueryInstruction,
} from "@reactive-dot/core/internal.js";
import {
  query as queryAction,
  queryInk,
} from "@reactive-dot/core/internal/actions.js";
import {
  createSignal,
  createMemo,
  createResource,
  useContext,
} from "solid-js";
import { type Observable } from "rxjs";

type FetchOptions = {
  fetchKey?: string | number;
};

// Helper functions
function interlace<T>(arr1: T[], arr2: Array<[unknown, number]>): unknown[] {
  const result: unknown[] = [...arr1];
  for (const [value, index] of arr2) {
    result.splice(index, 0, value);
  }
  return result;
}

function findAllIndexes<T>(arr: T[], predicate: (item: T) => boolean): number[] {
  const indexes: number[] = [];
  arr.forEach((item, index) => {
    if (predicate(item)) indexes.push(index);
  });
  return indexes;
}

async function processInkInstructions(
  api: unknown,
  inkClient: unknown,
  address: string,
  instructions: InkQueryInstruction[],
  signal: AbortSignal,
): Promise<unknown[]> {
  const results: unknown[] = [];
  for (const instruction of instructions) {
    if (!("multi" in instruction)) {
      const result = await queryInk(api, inkClient, address, instruction, { signal });
      results.push(result);
    } else {
      const { multi, directives, ...rest } = instruction;
      switch (rest.instruction) {
        case "read-storage": {
          const { keys, ...restStorage } = rest;
          const keyResults = await Promise.all(
            keys.map((key) =>
              queryInk(api, inkClient, address, { ...restStorage, key }, { signal }),
            ),
          );
          results.push(...keyResults);
          break;
        }
        case "send-message": {
          const { bodies, ...restMessage } = rest;
          const bodyResults = await Promise.all(
            bodies.map((body) =>
              queryInk(api, inkClient, address, { ...restMessage, body }, { signal }),
            ),
          );
          results.push(...bodyResults);
          break;
        }
      }
    }
  }
  return results;
}

async function processQueryInstructions(
  config: Config,
  chainId: ChainId,
  query: Query,
  signal: AbortSignal,
): Promise<unknown[]> {
  const results: unknown[] = [];
  const api = await createTypedApi(() => ({ config, chainId }))();
  if (!api) throw new Error("Failed to get typed API");

  for (const instruction of query.instructions) {
    if (instruction.instruction === "read-contract") {
      const { contract } = instruction;
      const inkClient = await createInkClient(() => contract)();
      if (!("multi" in instruction)) {
        const { address, instructions: inkInstructions } = instruction;
        const inkResults = await processInkInstructions(
          api,
          inkClient,
          address,
          inkInstructions,
          signal,
        );
        results.push(...inkResults);
      } else {
        const { addresses, multi, directives, ...rest } = instruction;
        for (const address of addresses) {
          const inkResults = await processInkInstructions(
            api,
            inkClient,
            address,
            rest.instructions,
            signal,
          );
          results.push(...inkResults);
        }
      }
    } else {
      if (!("multi" in instruction)) {
        const result = await queryAction(api, instruction, { signal });
        if (result instanceof Observable) {
          const value = await new Promise((resolve, reject) => {
            const subscription = result.subscribe({
              next: resolve,
              error: reject,
            });
            signal.addEventListener("abort", () => {
              subscription.unsubscribe();
              reject(new Error("Aborted"));
            });
          });
          results.push(value);
        } else {
          results.push(result);
        }
      } else {
        const { args, multi, directives, ...rest } = instruction;
        const multiResults = await Promise.all(
          args.map(async (arg) => {
            const result = await queryAction(api, { ...rest, args: arg }, { signal });
            if (result instanceof Observable) {
              const value = await new Promise((resolve, reject) => {
                const subscription = result.subscribe({
                  next: resolve,
                  error: reject,
                });
                signal.addEventListener("abort", () => {
                  subscription.unsubscribe();
                  reject(new Error("Aborted"));
                });
              });
              return value;
            }
            return result;
          }),
        );
        results.push(...multiResults);
      }
    }
  }

  return results;
}

/**
 * Primitive for querying data from chain, and returning the response.
 */
export function createLazyLoadQuery<
  TChainId extends ChainId | undefined,
  TQuery extends QueryArgument<TChainId>
>(
  query: () => TQuery,
  options?: ChainHookOptions<TChainId> & FetchOptions,
): () => InferQueryArgumentResult<TChainId, TQuery>;

/**
 * Primitive for querying data from chain, and returning the response.
 */
export function createLazyLoadQuery<
  TChainIds extends Array<ChainId | undefined>,
  TOptions extends {
    [P in keyof TChainIds]: QueryOptions<TChainIds[P]>;
  }
>(
  queryOptions: () => TOptions & {
    [P in keyof TChainIds]: QueryOptions<TChainIds[P]>;
  },
  options?: FetchOptions,
): () => {
  [P in keyof TOptions]: InferQueryArgumentResult<
    TOptions[P]["chainId"],
    TOptions[P]["query"]
  >;
};

export function createLazyLoadQuery(
  queryOrOptions: unknown,
  mayBeOptions?: unknown,
) {
  const config = createConfig();
  const contextChainId = useContext(ChainIdContext);

  const isSingleQuery = createMemo(() => {
    const result = (queryOrOptions as () => unknown)();
    return typeof result === "function";
  });

  const normalizedOptions = createMemo(() => {
    const queryResult = (queryOrOptions as () => unknown)();
    if (isSingleQuery()) {
      const chainId =
        (mayBeOptions as ChainHookOptions<ChainId> | undefined)?.chainId ??
        contextChainId;
      return [
        {
          chainId,
          query: queryResult as QueryArgument<ChainId>,
        },
      ];
    }
    return (queryResult as Array<QueryOptions<ChainId>>).map((opt) => ({
      chainId: opt.chainId ?? contextChainId,
      query: opt.query,
    }));
  });

  const validQueries = createMemo(() =>
    normalizedOptions().filter(
      (opt) => opt.query !== undefined && opt.chainId !== undefined,
    ),
  );

  const [data] = createResource(
    () => ({
      queries: validQueries(),
      fetchKey: (mayBeOptions as FetchOptions | undefined)?.fetchKey,
      config: config(),
    }),
    async ({ queries, config }) => {
      if (queries.length === 0) return [];
      const controller = new AbortController();
      try {
        const results = await Promise.all(
          queries.map(async (q) => {
            const chainConfig = config.chains[q.chainId!];
            if (!chainConfig) {
              throw new Error(`No config for chain ${q.chainId}`);
            }
            const builtQuery = q.query(chainConfig.chain);
            return processQueryInstructions(
              config,
              q.chainId!,
              builtQuery,
              controller.signal,
            );
          }),
        );
        return results.flat();
      } catch (error) {
        if (error instanceof Error && error.message === "Aborted") {
          return idle;
        }
        throw error;
      }
    },
    {
      initialValue: idle,
    },
  );

  return createMemo(() => {
    const currentData = data();
    const options = normalizedOptions();
    if (currentData === idle || data.loading) {
      return isSingleQuery() ? idle : options.map(() => idle);
    }
    if (currentData instanceof Error) {
      return isSingleQuery() ? currentData : options.map(() => currentData);
    }
    if (isSingleQuery()) return currentData;
    return interlace(
      currentData as unknown[],
      findAllIndexes(options, (opt) => opt.query === undefined).map(
        (index) => [idle, index] as const,
      ),
    );
  });
}

/**
 * Primitive for querying data from chain, returning the response & a refresher function.
 *
 * @deprecated Use createLazyLoadQuery with options.fetchKey instead
 */
export function createLazyLoadQueryWithRefresh<
  TChainId extends ChainId | undefined,
  TQuery extends QueryArgument<TChainId>
>(
  query: () => TQuery,
  options?: ChainHookOptions<TChainId>,
): [
  data: () => InferQueryArgumentResult<TChainId, TQuery>,
  refresh: () => void,
] {
  const [fetchKey, setFetchKey] = createSignal(0);
  const data = createLazyLoadQuery(query, {
    ...options,
    fetchKey: fetchKey(),
  });
  const refresh = () => setFetchKey((k) => k + 1);
  return [data, refresh];
}
