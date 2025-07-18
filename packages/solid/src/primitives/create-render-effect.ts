import { createSignal, createEffect } from "solid-js";

/**
 * @internal
 */
export function createRenderEffect<T>(effect: () => void, key: () => T) {
  const [prevKey, setPrevKey] = createSignal(key());

  createEffect(() => {
    const currentKey = key();
    if (prevKey() !== currentKey) {
      setPrevKey(currentKey);
      effect();
    }
  });
}
