import type { Contract } from "@reactive-dot/core/internal.js";
import { getInkClient } from "@reactive-dot/core/internal/actions.js";
import { createResource } from "solid-js";

/**
 * Primitive for creating an ink client from a contract
 * @param contract - The contract accessor
 * @returns Ink client resource
 */
export function createInkClient(contract: () => Contract | undefined) {
  const [inkClient] = createResource(
    contract,
    async (currentContract) => {
      if (!currentContract) return undefined;
      return getInkClient(currentContract);
    }
  );
  
  return inkClient;
}
