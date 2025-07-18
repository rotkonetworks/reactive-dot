import { createSignal } from "solid-js";

// TODO: Implement error tracking for stores
const [_queryErrors, setQueryErrors] = createSignal(new Set());

/**
 * Primitive for getting function to reset query error caught by error boundary
 *
 * @returns Function to reset caught query error
 */
export function createQueryErrorResetter() {
  return () => {
    setQueryErrors(new Set());
  };
}
