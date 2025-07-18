import { createAsyncAction } from "./create-async-action.js";
import { idle, MutationError, pending } from "@reactive-dot/core";
import { renderHook } from "@solidjs/testing-library";
import { Subject } from "rxjs";
import { describe, expect, it, vi } from "vitest";

describe("createAsyncAction", () => {
  it("should handle Promise-based actions", async () => {
    const mockAction = vi.fn().mockResolvedValue("success");
    const { result } = renderHook(() => createAsyncAction(mockAction));

    expect(result[0]()).toBe(idle);

    await result[1]();

    expect(mockAction).toHaveBeenCalled();
    expect(result[0]()).toBe("success");
  });

  it("should handle Observable-based actions", async () => {
    const subject = new Subject<string>();
    const mockAction = vi.fn().mockReturnValue(subject);
    const { result } = renderHook(() => createAsyncAction(mockAction));

    expect(result[0]()).toBe(idle);

    result[1]();

    expect(result[0]()).toBe(pending);

    subject.next("success");

    expect(result[0]()).toBe("success");
  });

  it("should handle synchronous rejection", async () => {
    const error = new Error("test error");
    const mockAction = vi.fn(() => {
      throw error;
    });
    const { result } = renderHook(() => createAsyncAction(mockAction));

    try {
      await result[1]();
    } catch {
      /* empty */
    }

    expect(result[0]()).toBeInstanceOf(MutationError);
    expect((result[0]() as MutationError).cause).toBe(error);
  });

  it("should handle Promise rejection", async () => {
    const error = new Error("test error");
    const mockAction = vi.fn().mockRejectedValue(error);
    const { result } = renderHook(() => createAsyncAction(mockAction));

    try {
      await result[1]();
    } catch {
      /* empty */
    }

    expect(result[0]()).toBeInstanceOf(MutationError);
    expect((result[0]() as MutationError).cause).toBe(error);
  });

  it("should handle Observable errors", () => {
    const subject = new Subject<string>();
    const error = new Error("test error");
    const mockAction = vi.fn().mockReturnValue(subject);
    const { result } = renderHook(() => createAsyncAction(mockAction));

    result[1]();

    subject.error(error);

    expect(result[0]()).toBeInstanceOf(MutationError);
    expect((result[0]() as MutationError).cause).toBe(error);
  });
});
