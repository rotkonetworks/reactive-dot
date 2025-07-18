import { createConfig } from "./create-config.js";
import { createSignal, createEffect } from "solid-js";

/**
 * @internal
 */
export function createSsrValue<T>(clientValue: () => T, serverValue: () => T) {
  const config = createConfig();
  const enabled = config.ssr ?? false;

  const [currentValue, setCurrentValue] = createSignal(
    enabled ? serverValue() : clientValue()
  );

  createEffect(() => {
    if (enabled && typeof window !== "undefined") {
      setCurrentValue(() => clientValue());
    }
  });

  return currentValue;
}
