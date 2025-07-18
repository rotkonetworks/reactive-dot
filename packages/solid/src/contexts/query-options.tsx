import { createContext, createMemo, type ParentProps } from "solid-js";

export const SubscriptionContext = createContext({ active: true });

type SubscriptionProps = ParentProps<{
  active: boolean;
}>;

/**
 * SolidJS context to control subscription options.
 *
 * @param props - Component props
 * @returns SolidJS element
 */
export function QueryOptionsProvider(props: SubscriptionProps) {
  const value = createMemo(() => ({ active: props.active }));
  
  return (
    <SubscriptionContext.Provider value={value()}>
      {props.children}
    </SubscriptionContext.Provider>
  );
}
