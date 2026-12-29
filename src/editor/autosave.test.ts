import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createAutosave, savesDone, type SaveStatus } from "./autosave";

describe("autosave", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("writes only the newest value after a pause", async () => {
    const write = vi.fn(async (_: string) => {});
    const saver = createAutosave(write, () => {});
    saver.schedule("a");
    saver.schedule("ab");
    await vi.advanceTimersByTimeAsync(499);
    expect(write).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(write.mock.calls).toEqual([["ab"]]);
  });

  it("writes immediately with flush, one time only", async () => {
    const write = vi.fn(async (_: string) => {});
    const saver = createAutosave(write, () => {});
    saver.schedule("a");
    void saver.flush();
    await savesDone();
    await vi.runAllTimersAsync();
    expect(write).toHaveBeenCalledTimes(1);
  });

  it("keeps the text when a write fails", async () => {
    const write = vi.fn(async (_: string) => {}).mockRejectedValueOnce(new Error("full"));
    const status: SaveStatus[] = [];
    const saver = createAutosave(write, (s) => status.push(s));
    saver.schedule("a");
    await saver.flush();
    expect(status.at(-1)).toBe("failed");
    await saver.flush();
    expect(write).toHaveBeenLastCalledWith("a");
    expect(status.at(-1)).toBe("saved");
  });
});
