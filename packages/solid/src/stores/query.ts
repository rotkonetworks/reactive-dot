import { createStoreFamily } from "../utils/create-store-family.js";
import { objectId } from "../utils/object-id.js";
import type { type ChainId, type Config, Query, idle } from "@reactive-dot/core";
import { stringify } from "@reactive-dot/core/internal.js";
import { createSignal } from "solid-js";

export const queryPayloadStore = createStoreFamily(
  (_config: Config, _params: Array<{ chainId: ChainId; query: Query }>) => {
    // TODO: Implement full query processing logic
    const [data, _setData] = createSignal(idle);
    return data;
  },
  (_config, _params) =>
    [
      objectId(_config),
      ...params.map((param) => [
        param.chainId,
        stringify(param.query.instructions),
      ]),
    ].join(),
);
