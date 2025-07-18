import { createClient } from "../primitives/create-client.js";
import type { ChainId, Config } from "@reactive-dot/core";
import { getBlock } from "@reactive-dot/core/internal/actions.js";
import { createResource } from "solid-js";
import { from } from "rxjs";

export function finalizedBlockStore(config: Config, chainId: ChainId | undefined) {
  const client = createClient({ chainId });
  
  const [block] = createResource(
    () => client(),
    async (currentClient) => {
      if (!currentClient) return undefined;
      
      // Convert observable to promise
      return new Promise((resolve, reject) => {
        const subscription = from(getBlock(currentClient, { tag: "finalized" })).subscribe({
          next: resolve,
          error: reject,
        });
        
        return () => subscription.unsubscribe();
      });
    }
  );
  
  return block;
}

export function bestBlockStore(config: Config, chainId: ChainId | undefined) {
  const client = createClient({ chainId });
  
  const [block] = createResource(
    () => client(),
    async (currentClient) => {
      if (!currentClient) return undefined;
      
      // Convert observable to promise
      return new Promise((resolve, reject) => {
        const subscription = from(getBlock(currentClient, { tag: "best" })).subscribe({
          next: resolve,
          error: reject,
        });
        
        return () => subscription.unsubscribe();
      });
    }
  );
  
  return block;
}
