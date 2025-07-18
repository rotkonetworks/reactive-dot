import { createStoreFamily } from "./create-store-family.js";
import { createSignal } from "solid-js";
import { expect, it } from "vitest";

it("should create a store family", () => {
  const myStoreFamily = createStoreFamily(
    (param: string) => {
      const [value] = createSignal(`Hello ${param}`);
      return value;
    },
  );

  const storeA = myStoreFamily("Solid");
  const storeB = myStoreFamily("Solid");

  expect(storeA).toBe(storeB);
});

it("should return different stores for different params", () => {
  const myStoreFamily = createStoreFamily(
    (param: string) => {
      const [value] = createSignal(`Hello ${param}`);
      return value;
    },
  );

  const storeA = myStoreFamily("World");
  const storeB = myStoreFamily("Solid");

  expect(storeA).not.toBe(storeB);
});

it("should use custom key generator", () => {
  const countStoreFamily = createStoreFamily(
    (a: number, b: number) => {
      const [value] = createSignal(a + b);
      return value;
    },
    (a, b) => [a, b]?.toSorted().join(),
  );

  const store1 = countStoreFamily(1, 2);
  const store2 = countStoreFamily(1, 2);
  const store3 = countStoreFamily(2, 1);

  expect(store1).toBe(store2);
  expect(store1).toBe(store3);
});

it("should delete stores", () => {
  const countStoreFamily = createStoreFamily((id: number) => {
    const [value] = createSignal(id);
    return value;
  });

  const store1 = countStoreFamily(1);

  expect(countStoreFamily.delete(1)).toBe(true);

  const store2 = countStoreFamily(1);

  expect(store1).not.toBe(store2);
});

it("should handle no arguments", () => {
  const noArgsFamily = createStoreFamily(() => {
    const [value] = createSignal(0);
    return value;
  });

  const store1 = noArgsFamily();
  const store2 = noArgsFamily();

  expect(store1).toBe(store2);
});
