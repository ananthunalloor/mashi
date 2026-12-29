// @vitest-environment jsdom
import { Editor } from "@tiptap/core";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";

import { extensions } from "./extensions";
import { Toolbar } from "./Toolbar";

vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);

const host = document.body.appendChild(document.createElement("div"));
const root = createRoot(host);
afterEach(() => act(() => root.unmount()));

it("formats the text and shows which format is on", async () => {
  const editor = new Editor({ extensions, content: "milk", contentType: "markdown" });
  await act(async () => root.render(<Toolbar editor={editor} />));

  const button = (label: string) => host.querySelector<HTMLElement>(`[aria-label="${label}"]`)!;
  const press = (label: string) => act(async () => button(label).click());

  await press("Checklist");
  expect(editor.getMarkdown().trim()).toBe("- [ ] milk");
  expect(button("Checklist").getAttribute("aria-pressed")).toBe("true");

  await press("Bullet list");
  expect(editor.getMarkdown().trim()).toBe("- milk");
  expect(button("Checklist").getAttribute("aria-pressed")).toBe("false");

  await act(async () => void editor.commands.selectAll());
  await press("Bold");
  expect(editor.getMarkdown().trim()).toBe("- **milk**");

  editor.destroy();
});
