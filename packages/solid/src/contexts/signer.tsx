import type { PolkadotSigner } from "polkadot-api";
import { createContext, type ParentProps } from "solid-js";

export const SignerContext = createContext<PolkadotSigner | undefined>();

export type SignerProviderProps = ParentProps<{
  /**
   * The default signer
   */
  signer: PolkadotSigner | undefined;
}>;

/**
 * SolidJS context provider to assign a default signer.
 *
 * @param props - Component props
 * @returns SolidJS element
 */
export function SignerProvider(props: SignerProviderProps) {
  return (
    <SignerContext.Provider value={props.signer}>
      {props.children}
    </SignerContext.Provider>
  );
}
