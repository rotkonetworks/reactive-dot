import {
  type MutationEvent,
  MutationEventSubjectContext,
} from "../contexts/mutation.js";
import { useContext, onCleanup } from "solid-js";

/**
 * Primitive that watches for mutation events.
 *
 * @param effect - Callback when new mutation event is emitted
 */
export function createMutationEffect(effect: (event: MutationEvent) => void) {
  const mutationEventSubject = useContext(MutationEventSubjectContext);

  const subscription = mutationEventSubject.subscribe({ next: effect });

  onCleanup(() => subscription.unsubscribe());
}
