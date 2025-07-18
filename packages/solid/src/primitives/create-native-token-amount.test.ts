import {
  createNativeTokenAmountFromNumber,
  createNativeTokenAmountFromPlanck,
} from "./create-native-token-amount.js";
import { DenominatedNumber } from "@reactive-dot/utils";
import { describe, expect, it, vi } from "vitest";
import { createRoot } from "solid-js";

vi.mock("./create-chain-spec-data", () => ({
  createChainSpecData: vi.fn(() => () => ({
    properties: {
      tokenDecimals: 12,
      tokenSymbol: "DOT",
    },
  })),
}));

describe("createNativeTokenAmountFromPlanck", () => {
  it("should convert planck value to DenominatedNumber", () => {
    createRoot(() => {
      const result = createNativeTokenAmountFromPlanck(() => 1000000000000n);

      expect(result()).toBeInstanceOf(DenominatedNumber);
      expect(result().toLocaleString("en-US")).toContain("1");
    });
  });

  it("should return conversion function when no planck value provided", () => {
    createRoot(() => {
      const converter = createNativeTokenAmountFromPlanck();

      expect(converter).toBeTypeOf("function");

      const result = converter(1000000000000n);

      expect(result).toBeInstanceOf(DenominatedNumber);
      expect(result.toLocaleString("en-US")).toContain("1");
    });
  });
});

describe("createNativeTokenAmountFromNumber", () => {
  it("should convert number value to DenominatedNumber", () => {
    createRoot(() => {
      const result = createNativeTokenAmountFromNumber(() => 1);

      expect(result()).toBeInstanceOf(DenominatedNumber);
      expect(result().toLocaleString("en-US")).toContain("1");
    });
  });

  it("should convert string number to DenominatedNumber", () => {
    createRoot(() => {
      const result = createNativeTokenAmountFromNumber(() => "1.5");

      expect(result()).toBeInstanceOf(DenominatedNumber);
      expect(result().toLocaleString("en-US")).toContain("1.5");
    });
  });

  it("should return conversion function when no number provided", () => {
    createRoot(() => {
      const converter = createNativeTokenAmountFromNumber();

      expect(converter).toBeTypeOf("function");

      const result = converter(2);

      expect(result).toBeInstanceOf(DenominatedNumber);
      expect(result.toLocaleString("en-US")).toContain("2");
    });
  });
});
