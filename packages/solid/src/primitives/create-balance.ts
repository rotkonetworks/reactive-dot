import { spendableBalance } from "@reactive-dot/core/internal/maths.js";
import type { ChainHookOptions } from "./types.js";
import { createNativeTokenAmountFromPlanck } from "./create-native-token-amount.js";
import { createLazyLoadQuery } from "./create-query.js";
import type { DenominatedNumber } from "@reactive-dot/utils";
import type { SS58String } from "polkadot-api";
import { createMemo } from "solid-js";

type SystemAccount = {
  nonce: number;
  consumers: number;
  providers: number;
  sufficients: number;
  data: {
    free: bigint;
    reserved: bigint;
    frozen: bigint;
    flags: bigint;
  };
};

type Options = ChainHookOptions & {
  includesExistentialDeposit?: boolean;
};

/**
 * Primitive for getting an account's spendable balance.
 *
 * @param address - The account's address
 * @param options - Additional options
 * @returns The account's spendable balance
 */
export function createSpendableBalance(
  address: () => SS58String,
  options?: Options,
): () => DenominatedNumber | undefined;
/**
 * Primitive for getting accounts' spendable balances.
 *
 * @param addresses  - The account-addresses
 * @param options - Additional options
 * @returns The accounts' spendable balances
 */
export function createSpendableBalance(
  addresses: () => SS58String[],
  options?: Options,
): () => DenominatedNumber[] | undefined;
export function createSpendableBalance(
  addressOrAddresses: () => SS58String | SS58String[],
  { includesExistentialDeposit = false, ...options }: Options = {},
): () => DenominatedNumber | DenominatedNumber[] | undefined {
  const addresses = createMemo(() => {
    const value = addressOrAddresses();
    return Array.isArray(value) ? value : [value];
  });

  const queryResult = createLazyLoadQuery(
    () => (builder) =>
      builder.constant("Balances", "ExistentialDeposit").storages(
        "System",
        "Account",
        addresses().map((address) => [address] as const),
      ),
    options,
  );

  const nativeTokenFromPlanck = createNativeTokenAmountFromPlanck(options);

  const result = createMemo(() => {
    const data = queryResult();
    
    if (!data) return undefined;
    
    const [existentialDeposit, accounts] = data as [bigint, SystemAccount[]];

    const balances = accounts.map(({ data: { free, reserved, frozen } }) =>
      nativeTokenFromPlanck(
        spendableBalance({
          free,
          reserved,
          frozen,
          existentialDeposit,
          includesExistentialDeposit,
        }),
      ),
    );

    const isSingleAddress = !Array.isArray(addressOrAddresses());
    return isSingleAddress ? balances[0] : balances;
  });

  return result;
}
