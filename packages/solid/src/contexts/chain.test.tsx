import { ChainIdContext, ChainProvider } from "./chain.js";
import { render } from "@solidjs/testing-library";
import { useContext } from "solid-js";
import { expect, it } from "vitest";

it("should provide chainId via context", () => {
  const chainId = 1;
  
  function TestComponent() {
    const value = useContext(ChainIdContext);
    return <div data-testid="value">{value}</div>;
  }
  
  const { getByTestId } = render(() => (
    <ChainProvider chainId={chainId}>
      <TestComponent />
    </ChainProvider>
  ));

  expect(getByTestId("value").textContent).toBe("1");
});

it("should render children", () => {
  const { getByTestId } = render(() => (
    <ChainProvider chainId={1}>
      <div data-testid="child">Test Child</div>
    </ChainProvider>
  ));

  expect(getByTestId("child").textContent).toBe("Test Child");
});
