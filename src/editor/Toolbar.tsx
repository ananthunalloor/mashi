import { useEditorState, type Editor } from "@tiptap/react";
import { Bold, List, ListChecks } from "lucide-react";

import { IconButton } from "../components/ui/IconButton";

const actions = [
  {
    name: "bold",
    label: "Bold",
    icon: Bold,
    run: (editor: Editor) => editor.chain().focus().toggleBold().run(),
  },
  {
    name: "bulletList",
    label: "Bullet list",
    icon: List,
    run: (editor: Editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    name: "taskList",
    label: "Checklist",
    icon: ListChecks,
    run: (editor: Editor) => editor.chain().focus().toggleTaskList().run(),
  },
];

/** Formatting buttons at the bottom of the editor. */
export function Toolbar({ editor }: { editor: Editor }) {
  const active = useEditorState({
    editor,
    selector: ({ editor }) =>
      Object.fromEntries(actions.map(({ name }) => [name, editor.isActive(name)])),
  });

  return (
    <div className="sticky bottom-0 bg-surface pt-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
      <div
        role="toolbar"
        aria-label="Text format"
        className="flex justify-center gap-1 rounded-full border border-outline-variant bg-surface-container-high p-1"
        // Keep the cursor in the text, so that the keyboard stays open.
        onMouseDown={(event) => event.preventDefault()}
      >
        {actions.map(({ name, label, icon, run }) => (
          <IconButton
            key={name}
            icon={icon}
            label={label}
            aria-pressed={active[name]}
            className="aria-pressed:bg-secondary-container aria-pressed:text-on-secondary-container"
            onClick={() => run(editor)}
          />
        ))}
      </div>
    </div>
  );
}
