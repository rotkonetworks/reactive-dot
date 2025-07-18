import { vi } from "vitest";
import "@testing-library/jest-dom";
import { cleanup } from "@solidjs/testing-library";
import { afterEach } from "vitest";

// Mock WebSocket globally
global.WebSocket = vi.fn().mockImplementation((url) => ({
  url,
  readyState: 0,
  close: vi.fn(),
  send: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
}));

// Clean up after each test
afterEach(() => {
  cleanup();
});
