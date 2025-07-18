import { MutationEventSubjectContext } from "../contexts/mutation.js";
import { SignerContext } from "../contexts/signer.js";
import { tapTx } from "../utils/tap-tx.js";
import type { ChainHookOptions } from "./types.js";
import { createAsyncAction } from "./create-async-action.js";
import { internal_createChainId } from "./create-chain-id.js";
import { createConfig } from "./create-config.js";
import { typedApiStore } from "../stores/typed-api.js";
import type { ChainId } from "@reactive-dot/core";
import { MutationError } from "@reactive-dot/core";
import type {
  ChainDescriptorOf,
  TxOptionsOf,
} from "@reactive-dot/core/internal.js";
import type { PolkadotSigner, Transaction, TypedApi } from "polkadot-api";
import { useContext } from "solid-js";
import { from } from "rxjs";
import { switchMap } from "rxjs/operators";

/**
 * Primitive for sending transactions to chains.
 *
 * @param action - The function to create the transaction
 * @param options - Additional options
 * @returns The current transaction state & submit function
 */
export function createMutation<
  TAction extends (
    tx: TypedApi<ChainDescriptorOf<TChainId>>["tx"],
  ) => // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Transaction<any, any, any, any>,
  TChainId extends ChainId | undefined,
>(
  action: TAction,
  options?: ChainHookOptions<TChainId> & {
    /**
     * Override default signer
     */
    signer?: PolkadotSigner;
    /**
     * Additional transaction options
     */
    txOptions?: TxOptionsOf<ReturnType<TAction>>;
  },
) {
  const config = createConfig();
  const chainId = internal_createChainId(options);
  const mutationEventSubject = useContext(MutationEventSubjectContext);
  const contextSigner = useContext(SignerContext);

  return createAsyncAction(
    (submitOptions?: {
      signer?: PolkadotSigner;
      txOptions?: TxOptionsOf<ReturnType<TAction>>;
    }) => {
      const signer =
        submitOptions?.signer ?? options?.signer ?? contextSigner;

      if (signer === undefined) {
        throw new MutationError("No signer provided");
      }

      const typedApi = typedApiStore(config, chainId)();
      if (!typedApi) {
        throw new MutationError("TypedApi not ready");
      }

      return from(Promise.resolve(typedApi)).pipe(
        switchMap((typedApi) => {
          const transaction = action(typedApi.tx);

          return transaction
            .signSubmitAndWatch(
              signer,
              submitOptions?.txOptions ?? options?.txOptions,
            )
            .pipe(tapTx(mutationEventSubject, chainId, transaction));
        }),
      );
    },
  );
}
