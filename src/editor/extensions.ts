import { TaskItem, TaskList } from "@tiptap/extension-list";
import { Markdown } from "@tiptap/markdown";
import { Placeholder } from "@tiptap/extensions";
import StarterKit from "@tiptap/starter-kit";

/** What the editor understands. The note is stored as Markdown. */
export const extensions = [
  StarterKit.configure({
    link: { openOnClick: false },
    underline: false, // Markdown has no underline
  }),
  TaskList,
  TaskItem.configure({ nested: true }),
  Placeholder.configure({ placeholder: "Start to write…" }),
  Markdown,
];
