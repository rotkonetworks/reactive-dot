import { SignerContext } from "../contexts/signer.js";
import { useContext } from "solid-js";

/**
 * Primitive for getting the current signer.
 *
 * @returns The current signer
 */
export function createSigner() {
  return useContext(SignerContext);
}
