import { describe, expect, it } from "vitest";

import { formatEdited, plainPreview } from "./format";

describe("plainPreview", () => {
  it("removes Markdown symbols", () => {
    const markdown = "# Plan\n\n- [ ] Buy **milk**\n- [x] Call _Anu_\n> see [site](https://a.b) `now`";
    expect(plainPreview(markdown)).toBe("Plan Buy milk Call Anu see site now");
  });

  it("keeps symbols that are part of a word", () => {
    expect(plainPreview("file_name is 2*3")).toBe("file_name is 2*3");
  });

  it("removes escape characters", () => {
    expect(plainPreview("2\\*3 and \\[x\\]")).toBe("2*3 and [x]");
  });

  it("limits the length", () => {
    expect(plainPreview("a".repeat(500), 10)).toHaveLength(10);
  });
});

describe("formatEdited", () => {
  const now = new Date(2026, 11, 29, 15, 0).getTime();
  const format = (date: Date) => formatEdited(date.getTime(), now, "en-US").replace(/\s/g, " ");

  it("names today and yesterday", () => {
    expect(format(new Date(2026, 11, 29, 14, 15))).toBe("Today, 2:15 PM");
    expect(format(new Date(2026, 11, 28, 9, 0))).toBe("Yesterday, 9:00 AM");
  });

  it("shows the date for older notes, with the year when it is different", () => {
    expect(format(new Date(2026, 10, 3))).toBe("Nov 3");
    expect(format(new Date(2025, 10, 3))).toBe("Nov 3, 2025");
  });
});
