import type {
 InferQueryArgumentResult,
 QueryArgument,
} from "../primitives/types.js";
import { createLazyLoadQuery } from "../primitives/create-query.js";
import type { ChainId } from "@reactive-dot/core";
import type { JSX } from "solid-js";

type QueryRendererProps<
 TChainId extends ChainId | undefined,
 TQuery extends QueryArgument<TChainId>,
> = {
 query: TQuery;
 chainId?: TChainId;
 children: (result: InferQueryArgumentResult<TChainId, TQuery>) => JSX.Element;
};

/**
* Component for rendering the result of a query.
*
* @experimental
*/
export function QueryRenderer<
 TChainId extends ChainId | undefined,
 TQuery extends QueryArgument<TChainId>,
>(props: QueryRendererProps<TChainId, TQuery>) {
 const result = createLazyLoadQuery(() => props.query, { 
   get chainId() { return props.chainId; }
 });
 
 return <>{props.children(result())}</>;
}
