/* eslint-disable @typescript-eslint/no-explicit-any */
export function nativeTokenInfoFromChainSpecData(chainSpecData: any) {
  return {
    decimals: chainSpecData?.properties?.tokenDecimals ?? 0,
    code: chainSpecData?.properties?.tokenSymbol ?? "UNIT",
  };
}

export function spendableBalance(params: {
  free: bigint;
  reserved: bigint;
  frozen: bigint;
  existentialDeposit: bigint;
  includesExistentialDeposit: boolean;
}): bigint {
  const { free, frozen, existentialDeposit, includesExistentialDeposit } = params;
  const spendable = free - frozen;
  if (includesExistentialDeposit) {
    return spendable;
  }
  return spendable > existentialDeposit ? spendable - existentialDeposit : 0n;
}

// Export any other commonly used functions from internal
export function flatHead<_T>(arr: T[]): T {
  return Array.isArray(arr) && arr.length === 1 ? arr[0] : arr as T;
}

export function omit<T extends object, K extends keyof T>(
  obj: T,
  ...keys: K[]
): Omit<T, K> {
  const result = { ...obj };
  for (const key of keys) {
    delete result[key];
  }
  return result;
}

export function stringify(obj: unknown): string {
  return JSON.stringify(obj);
}

// Export types
export type ChainDescriptorOf<_T> = any;
export type QueryInstruction = any;
export type Falsy = false | null | undefined | 0 | "";
export type FalsyGuard<T, A, B> = T extends Falsy ? B : A;
export type InferQueryPayload<_T> = any;
export type Contract = { valueOf(): string };
export type InkQueryInstruction = any;
export type SimpleInkQueryInstruction = any;
export type SimpleQueryInstruction = any;
export type GenericTransaction = any;
export type InkMutationBuilder = any;
export type PatchedReturnType<_T> = any;
export type TxOptionsOf<_T> = any;
