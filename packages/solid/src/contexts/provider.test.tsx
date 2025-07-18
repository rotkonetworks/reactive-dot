import { createWalletsInitializer } from "../primitives/create-wallets-initializer.js";
import { ConfigContext } from "./config.js";
import { type MutationEvent, MutationEventSubjectContext } from "./mutation.js";
import { ReactiveDotProvider } from "./provider.js";
import type { Config } from "@reactive-dot/core";
import { render } from "@solidjs/testing-library";
import { useContext } from "solid-js";
import type { Subject } from "rxjs";
import { beforeEach, expect, it, vi } from "vitest";

// Mock dependencies
vi.mock("../primitives/create-wallets-initializer", () => ({
  createWalletsInitializer: vi.fn(),
}));

const mockConfig = {
  chains: {},
  wallets: [],
} as Config;

const mockInitialize = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(createWalletsInitializer).mockReturnValue([() => true, mockInitialize]);
});

it("should render children", () => {
  const { getByTestId } = render(() => (
    <ReactiveDotProvider config={mockConfig}>
      <div data-testid="child">Child content</div>
    </ReactiveDotProvider>
  ));

  expect(getByTestId("child").textContent).toBe("Child content");
});

it("should provide config context", () => {
  let contextValue: Config | undefined;

  function TestComponent() {
    contextValue = useContext(ConfigContext);
    return null;
  }

  render(() => (
    <ReactiveDotProvider config={mockConfig}>
      <TestComponent />
    </ReactiveDotProvider>
  ));

  expect(contextValue).toBe(mockConfig);
});

it("should provide mutation subject context", () => {
  let contextValue: Subject<MutationEvent> | undefined;

  function TestComponent() {
    contextValue = useContext(MutationEventSubjectContext);
    return null;
  }

  render(() => (
    <ReactiveDotProvider config={mockConfig}>
      <TestComponent />
    </ReactiveDotProvider>
  ));

  expect(contextValue).toBeDefined();
  expect(contextValue?.subscribe).toBeDefined();
});
