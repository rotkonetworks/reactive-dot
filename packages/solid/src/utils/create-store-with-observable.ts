import { createSignal, createEffect, onCleanup } from "solid-js";
import { type Observable, firstValueFrom } from "rxjs";

export function createStoreWithObservable<TValue>(
  getObservable: () => Observable<TValue>,
  options?: {
    initialValue?: TValue | (() => TValue);
  },
) {
  const initialValue = options?.initialValue instanceof Function
    ? options.initialValue()
    : options?.initialValue;

  const [value, setValue] = createSignal<TValue | undefined>(initialValue);
  const [error, setError] = createSignal<unknown>(null);
  const [loading, setLoading] = createSignal(!initialValue);

  createEffect(() => {
    const observable = getObservable();
    
    if (!initialValue) {
      firstValueFrom(observable)
        .then(setValue)
        .catch(setError)
        .finally(() => setLoading(false));
    }

    const subscription = observable.subscribe({
      next: (val) => {
        setValue(() => val);
        setLoading(false);
      },
      error: (err) => {
        setError(err);
        setLoading(false);
      },
    });

    onCleanup(() => subscription.unsubscribe());
  });

  return {
    value,
    error,
    loading,
  };
}
