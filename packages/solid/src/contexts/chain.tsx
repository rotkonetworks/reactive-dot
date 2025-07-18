import type { ChainId } from "@reactive-dot/core";
import { createContext, type ParentProps } from "solid-js";

export const ChainIdContext = createContext<ChainId | undefined>();

export type ChainProviderProps = ParentProps<{
  chainId: ChainId;
}>;

/**
 * SolidJS context provider for scoping to a specific chain.
 *
 * @param props - Component props
 * @returns SolidJS element
 */
export function ChainProvider(props: ChainProviderProps) {
  return (
    <ChainIdContext.Provider value={props.chainId}>
      {props.children}
    </ChainIdContext.Provider>
  );
}
