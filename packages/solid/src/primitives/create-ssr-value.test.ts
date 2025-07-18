import { createSsrValue } from "./create-ssr-value.js";
import { renderHook } from "@solidjs/testing-library";
import { describe, expect, it, beforeEach, vi } from "vitest";

// Mock createConfig
vi.mock("./create-config.js", () => ({
  createConfig: vi.fn(),
}));

import * as configModule from "./create-config.js";

describe("createSsrValue", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns clientValue immediately when SSR is disabled", () => {
    vi.mocked(configModule.createConfig).mockReturnValue({
      ssr: false,
      chains: {},
    });

    const { result } = renderHook(() =>
      createSsrValue(() => "client", () => "server")
    );

    expect(result()).toBe("client");
  });

  it("returns serverValue initially when SSR is enabled", () => {
    vi.mocked(configModule.createConfig).mockReturnValue({
      ssr: true,
      chains: {},
    });

    // For SSR tests, we need to simulate server environment
    const originalWindow = global.window;
    // @ts-expect-error -- testing SSR behavior
    delete global.window;

    const { result } = renderHook(() =>
      createSsrValue(() => "client", () => "server")
    );

    expect(result()).toBe("server");

    // Restore window
    global.window = originalWindow;
  });
});
