import {
  idle,
  MutationError,
  pending,
  type AsyncValue,
} from "@reactive-dot/core";
import { createSignal } from "solid-js";
import { Subject, type Observable } from "rxjs";

/**
 * @internal
 */
export function createAsyncAction<
  TArgs extends unknown[],
  TReturn extends Promise<unknown> | Observable<unknown>,
>(action: (...args: TArgs) => TReturn) {
  type Value =
    TReturn extends Promise<infer Value>
      ? Value
      : TReturn extends Observable<infer Value>
        ? Value
        : never;

  const [state, setState] = createSignal<AsyncValue<Value, MutationError>>(idle);

  const setError = (reason?: unknown) => setState(MutationError.from(reason));

  type ExecuteReturn =
    TReturn extends Promise<infer Value>
      ? Promise<Value>
      : TReturn extends Observable<infer Value>
        ? Subject<Value>
        : never;

  const execute = (...args: TArgs): ExecuteReturn => {
    const resolve = (value: unknown) => setState(value as Value);

    try {
      setState(pending);

      const result = action(...args);

      if (result instanceof Promise) {
        return result.then(resolve).catch(setError) as ExecuteReturn;
      } else {
        const subject = new Subject();

        result.subscribe({
          next: (value) => {
            resolve(value);
            subject.next(value);
          },
          error: (error) => {
            setError(error);
            subject.error(error);
          },
          complete: () => subject.complete(),
        });

        return subject as ExecuteReturn;
      }
    } catch (error) {
      setError(error);
      throw error;
    }
  };

  return [state, execute] as [state: typeof state, execute: typeof execute];
}
