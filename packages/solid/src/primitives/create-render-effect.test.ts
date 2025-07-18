import { createRenderEffect } from "./create-render-effect.js";
import { renderHook } from "@solidjs/testing-library";
import { createSignal } from "solid-js";

describe("createRenderEffect", () => {
  it("should call effect when key changes", async () => {
    const effect = vi.fn();
    
    renderHook(() => {
      const [key, setKey] = createSignal("initial");
      createRenderEffect(effect, key);
      
      // Change the key
      setKey("changed");
    });

    // Wait for effects to run
    await new Promise(resolve => setTimeout(resolve, 0));
    
    expect(effect).toHaveBeenCalledTimes(1);
  });

  it("should work with different key types", async () => {
    const effect = vi.fn();

    // Number
    renderHook(() => {
      const [numberKey, setNumberKey] = createSignal(1);
      createRenderEffect(effect, numberKey);
      setNumberKey(2);
    });
    
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(effect).toHaveBeenCalled();

    // Reset
    effect.mockClear();

    // Object
    const obj1 = { test: 1 };
    const obj2 = { test: 1 };
    renderHook(() => {
      const [objectKey, setObjectKey] = createSignal(obj1);
      createRenderEffect(effect, objectKey);
      setObjectKey(obj2);
    });
    
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(effect).toHaveBeenCalled();

    // Reset
    effect.mockClear();

    // Boolean
    renderHook(() => {
      const [booleanKey, setBooleanKey] = createSignal(false);
      createRenderEffect(effect, booleanKey);
      setBooleanKey(true);
    });
    
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(effect).toHaveBeenCalled();
  });

  it("should not call effect if key does not change", async () => {
    const effect = vi.fn();
    
    renderHook(() => {
      const [key, setKey] = createSignal("same");
      createRenderEffect(effect, key);
      
      // Set to same value
      setKey("same");
    });

    // Wait for effects to run
    await new Promise(resolve => setTimeout(resolve, 0));
    
    expect(effect).not.toHaveBeenCalled();
  });
});
