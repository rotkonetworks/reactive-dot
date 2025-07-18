import type { ChainHookOptions } from "./types.js";
import { createChainSpecData } from "./create-chain-spec-data.js";
import { nativeTokenInfoFromChainSpecData } from "@reactive-dot/core/internal.js";
import { DenominatedNumber } from "@reactive-dot/utils";
import { createMemo } from "solid-js";

/**
 * Primitive for returning the native token amount from a planck value.
 *
 * @param planck - The planck value
 * @param options - Additional options
 * @returns The native token amount
 */
export function createNativeTokenAmountFromPlanck(
  planck: () => bigint | number | string,
  options?: ChainHookOptions,
): () => DenominatedNumber;
/**
 * Primitive for returning a function that converts planck value to native token amount.
 *
 * @param options - Additional options
 * @returns Function for getting the native token amount from a planck value
 */
export function createNativeTokenAmountFromPlanck(
  options?: ChainHookOptions,
): (planck: bigint | number | string) => DenominatedNumber;
export function createNativeTokenAmountFromPlanck(
  planckOrOptions?: (() => bigint | number | string) | ChainHookOptions,
  maybeOptions?: ChainHookOptions,
):
  | (() => DenominatedNumber)
  | ((planck: bigint | number | string) => DenominatedNumber) {
  const options =
    typeof planckOrOptions === "function" ? maybeOptions : planckOrOptions;

  const chainSpecData = createChainSpecData(options);
  const nativeTokenInfo = createMemo(() => {
    const data = chainSpecData();
    return data ? nativeTokenInfoFromChainSpecData(data) : null;
  });

  if (typeof planckOrOptions === "function") {
    return createMemo(() => {
      const info = nativeTokenInfo();
      if (!info) return new DenominatedNumber(0, 0);
      
      return new DenominatedNumber(
        planckOrOptions(),
        info.decimals ?? 0,
        info.code,
      );
    });
  }

  return (planck: bigint | number | string) => {
    const info = nativeTokenInfo();
    if (!info) return new DenominatedNumber(0, 0);
    
    return new DenominatedNumber(
      planck,
      info.decimals ?? 0,
      info.code,
    );
  };
}

/**
 * Primitive for returning the native token amount from a number value
 *
 * @param number - The number value
 * @param options - Additional options
 * @returns The native token amount
 */
export function createNativeTokenAmountFromNumber(
  number: () => number | string,
  options?: ChainHookOptions,
): () => DenominatedNumber;
/**
 * Primitive for returning a function that converts number value to native token amount
 *
 * @param options - Additional options
 * @returns Function for getting the native token amount from a number value
 */
export function createNativeTokenAmountFromNumber(
  options?: ChainHookOptions,
): (number: number | string) => DenominatedNumber;
export function createNativeTokenAmountFromNumber(
  numberOrOptions?: (() => number | string) | ChainHookOptions,
  maybeOptions?: ChainHookOptions,
): (() => DenominatedNumber) | ((number: number | string) => DenominatedNumber) {
  const options =
    typeof numberOrOptions === "function" ? maybeOptions : numberOrOptions;

  const chainSpecData = createChainSpecData(options);
  const nativeTokenInfo = createMemo(() => {
    const data = chainSpecData();
    return data ? nativeTokenInfoFromChainSpecData(data) : null;
  });

  if (typeof numberOrOptions === "function") {
    return createMemo(() => {
      const info = nativeTokenInfo();
      if (!info) return DenominatedNumber.fromNumber(0, 0);
      
      return DenominatedNumber.fromNumber(
        numberOrOptions(),
        info.decimals ?? 0,
        info.code,
      );
    });
  }

  return (number: number | string) => {
    const info = nativeTokenInfo();
    if (!info) return DenominatedNumber.fromNumber(0, 0);
    
    return DenominatedNumber.fromNumber(
      number,
      info.decimals ?? 0,
      info.code,
    );
  };
}
