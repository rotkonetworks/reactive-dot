import { MutationEventSubjectContext } from "../contexts/mutation.js";
import { SignerContext } from "../contexts/signer.js";
import { tapTx } from "../utils/tap-tx.js";
import type { ChainHookOptions } from "./types.js";
import { createAsyncAction } from "./create-async-action.js";
import { internal_createChainId } from "./create-chain-id.js";
import { createConfig } from "./create-config.js";
import { inkClientStore } from "../stores/ink-client.js";
import { typedApiStore } from "../stores/typed-api.js";
import { MutationError } from "@reactive-dot/core";
import type {
  InkMutationBuilder,
  PatchedReturnType,
  TxOptionsOf,
} from "@reactive-dot/core/internal.js";
import { getInkContractTx } from "@reactive-dot/core/internal/actions.js";
import type { PolkadotSigner } from "polkadot-api";
import { useContext } from "solid-js";
import { from } from "rxjs";
import { switchMap } from "rxjs/operators";

/**
 * Primitive for mutating (writing to) a contract.
 *
 * @experimental
 * @param action - The function to create the transaction
 * @param options - Additional options
 * @returns The current transaction state & submit function
 */
export function createContractMutation<
  TAction extends (
    builder: InkMutationBuilder,
  ) => PatchedReturnType<InkMutationBuilder>,
>(
  action: TAction,
  options?: ChainHookOptions & {
    /**
     * Override default signer
     */
    signer?: PolkadotSigner;
    /**
     * Additional transaction options
     */
    txOptions?: TxOptionsOf<Awaited<ReturnType<TAction>>>;
  },
) {
  const config = createConfig();
  const chainId = internal_createChainId(options);
  const contextSigner = useContext(SignerContext);
  const mutationEventSubject = useContext(MutationEventSubjectContext);

  return createAsyncAction(
    (
      submitOptions?: {
        signer?: PolkadotSigner;
        txOptions?: TxOptionsOf<Awaited<ReturnType<TAction>>>;
      },
    ) => {
      const signer =
        submitOptions?.signer ?? options?.signer ?? contextSigner;

      if (signer === undefined) {
        throw new MutationError("No signer provided");
      }

      const typedApi = typedApiStore(config, chainId)();
      if (!typedApi) {
        throw new MutationError("TypedApi not ready");
      }

      return from(
        Promise.resolve(
          // @ts-expect-error TODO: fix this
          action(async (contract, address, message, body) => {
            const inkClient = await inkClientStore(contract)();
            if (!inkClient) {
              throw new MutationError("Ink client not ready");
            }
            
            return getInkContractTx(
              typedApi,
              inkClient,
              signer,
              address,
              // @ts-expect-error TODO: fix this
              message,
              body,
            );
          }),
        ),
      ).pipe(
        switchMap((tx) =>
          tx
            .signSubmitAndWatch(
              signer,
              submitOptions?.txOptions ?? options?.txOptions,
            )
            .pipe(tapTx(mutationEventSubject, chainId, tx)),
        ),
      );
    },
  );
}
