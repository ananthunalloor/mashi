// @vitest-environment jsdom
import { Editor, type Content } from "@tiptap/core";
import { describe, expect, it } from "vitest";

import { extensions } from "./extensions";
import { cleanMarkdown } from "./markdown";

function open(content: Content, markdown = true) {
  return new Editor({ extensions, content, contentType: markdown ? "markdown" : "json" });
}

const save = (editor: Editor) => cleanMarkdown(editor.getMarkdown());

describe("Markdown in the editor", () => {
  it("keeps the formats that the app uses", () => {
    const markdown = [
      "# Plan",
      "text **bold** *italic* `code`",
      "- one\n- two",
      "1. first\n2. second",
      "- [ ] open\n- [x] done",
      "> quote",
      "```\na &amp; b\n```",
      "[site](https://a.b)",
    ].join("\n\n");
    expect(save(open(markdown))).toBe(markdown);
  });

  it.each(["a & b < c > d", "snake_case_name", "say &amp; here", "use <div> tags", "> not a quote"])(
    "saves typed text and opens it again without changes: %s",
    (text) => {
      const typed = open(
        { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text }] }] },
        false,
      );
      expect(open(save(typed)).getText()).toBe(text);
    },
  );

  it("removes empty lines at the start and end", () => {
    expect(cleanMarkdown("\n\ntext\n\n  more\n\n")).toBe("text\n\n  more");
  });

  it("stores normal characters as they are", () => {
    expect(cleanMarkdown("snake\\_case &amp;&amp; 5 &lt; 6 &gt; 2")).toBe("snake_case && 5 < 6 > 2");
  });
});
