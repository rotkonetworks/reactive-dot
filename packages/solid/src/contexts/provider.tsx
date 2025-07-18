import { ConfigContext } from "./config.js";
import { MutationEventSubjectContext, type MutationEvent } from "./mutation.js";
import type { Config } from "@reactive-dot/core";
import { createSignal, type ParentProps } from "solid-js";
import { Subject } from "rxjs";

export type ReactiveDotProviderProps = ParentProps<{
  config: Config;
}>;

export function ReactiveDotProvider(props: ReactiveDotProviderProps) {
  const [mutationEventSubject] = createSignal(new Subject<MutationEvent>());

  return (
    <ConfigContext.Provider value={props.config}>
      <MutationEventSubjectContext.Provider value={mutationEventSubject()}>
        {props.children}
      </MutationEventSubjectContext.Provider>
    </ConfigContext.Provider>
  );
}
