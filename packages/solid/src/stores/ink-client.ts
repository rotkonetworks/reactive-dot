import { createStoreFamily } from "../utils/create-store-family.js";
import { type Contract } from "@reactive-dot/core/internal.js";
import { getInkClient } from "@reactive-dot/core/internal/actions.js";
import { createResource } from "solid-js";

export const inkClientStore = createStoreFamily(
  (contract: Contract) => {
    const [inkClient] = createResource(async () => getInkClient(contract));
    return inkClient;
  },
  (contract) => contract.valueOf(),
);
