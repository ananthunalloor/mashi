// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

import { applyTheme, loadTheme, nextTheme, saveTheme } from "./theme";

function fakeStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  };
}

describe("theme", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("keeps the selected theme", () => {
    vi.stubGlobal("localStorage", fakeStorage());
    expect(loadTheme()).toBe("system");
    saveTheme("dark");
    expect(loadTheme()).toBe("dark");
  });

  it("uses the system theme when storage is not available", () => {
    vi.stubGlobal("localStorage", undefined);
    expect(() => saveTheme("dark")).not.toThrow();
    expect(loadTheme()).toBe("system");
  });

  it("sets and removes the data-theme attribute", () => {
    const root = { dataset: {} as Record<string, string> } as unknown as HTMLElement;
    applyTheme("light", root);
    expect(root.dataset.theme).toBe("light");
    applyTheme("system", root);
    expect(root.dataset.theme).toBeUndefined();
  });

  it("goes through the three themes", () => {
    expect([nextTheme("system"), nextTheme("light"), nextTheme("dark")]).toEqual([
      "light",
      "dark",
      "system",
    ]);
  });
});
