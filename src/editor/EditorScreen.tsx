import { EditorContent, useEditor } from "@tiptap/react";
import { ArrowLeft } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { IconButton } from "../components/ui/IconButton";
import { getDatabase } from "../db/database";
import { getNote, updateNote, type Note } from "../db/notes";
import { formatEdited } from "../notes/format";
import { createAutosave, savesDone, type SaveStatus } from "./autosave";
import { extensions } from "./extensions";
import { cleanMarkdown } from "./markdown";
import { Toolbar } from "./Toolbar";

const DEFAULT_TITLE = "Untitled Note";

const statusText: Record<SaveStatus, string> = {
  saved: "Saved",
  saving: "Saving…",
  failed: "Not saved",
};

export function EditorScreen({ noteId, onBack }: { noteId: string; onBack: () => void }) {
  const [note, setNote] = useState<Note>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    let active = true;
    (async () => {
      await savesDone();
      const found = await getNote(await getDatabase(), noteId);
      if (!active) return;
      if (found) setNote(found);
      else setError("This note does not exist.");
    })().catch((reason) => active && setError(String(reason)));
    return () => {
      active = false;
    };
  }, [noteId]);

  if (note) return <NoteEditor key={note.id} note={note} onBack={onBack} />;

  return (
    <div className="p-2 pt-[calc(0.5rem+env(safe-area-inset-top))]">
      <IconButton icon={ArrowLeft} label="Back to notes" onClick={onBack} />
      {error && (
        <p role="alert" className="px-2 text-body-md text-error">
          {error}
        </p>
      )}
    </div>
  );
}

function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function NoteEditor({ note, onBack }: { note: Note; onBack: () => void }) {
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [title, setTitle] = useState(note.title === DEFAULT_TITLE ? "" : note.title);
  const [words, setWords] = useState(0);
  const content = useRef({ title: note.title, markdown: note.markdown });
  const [saver] = useState(() =>
    createAutosave<{ title: string; markdown: string }>(
      async (value) => updateNote(await getDatabase(), note.id, value),
      setStatus,
    ),
  );

  function change(part: Partial<{ title: string; markdown: string }>) {
    content.current = { ...content.current, ...part };
    saver.schedule(content.current);
  }

  const editor = useEditor({
    extensions,
    content: note.markdown,
    contentType: "markdown",
    editorProps: {
      attributes: { class: "note-body", "aria-label": "Note text" },
      // Keep the cursor above the toolbar while the page scrolls.
      scrollThreshold: { top: 0, right: 0, bottom: 96, left: 0 },
      scrollMargin: { top: 0, right: 0, bottom: 96, left: 0 },
    },
    onCreate: ({ editor }) => setWords(countWords(editor.getText())),
    onUpdate: ({ editor }) => {
      setWords(countWords(editor.getText()));
      change({ markdown: cleanMarkdown(editor.getMarkdown()) });
    },
  });

  // Save immediately when the user leaves the note or the app.
  useEffect(() => {
    const flushWhenHidden = () => {
      if (document.visibilityState === "hidden") void saver.flush();
    };
    document.addEventListener("visibilitychange", flushWhenHidden);
    return () => {
      document.removeEventListener("visibilitychange", flushWhenHidden);
      void saver.flush();
    };
  }, [saver]);

  return (
    <div className="mx-auto flex min-h-dvh max-w-[68ch] flex-col px-4 pt-[env(safe-area-inset-top)]">
      <header className="flex items-center justify-between py-2">
        <IconButton
          icon={ArrowLeft}
          label="Back to notes"
          className="border border-outline-variant bg-card"
          onClick={onBack}
        />
        <p
          role="status"
          className={`text-label-sm ${status === "failed" ? "text-error" : "text-on-surface-variant"}`}
        >
          {statusText[status]}
        </p>
      </header>

      <input
        aria-label="Note title"
        placeholder={DEFAULT_TITLE}
        value={title}
        enterKeyHint="next"
        className="w-full bg-transparent font-display text-headline-lg outline-none"
        onChange={(event) => {
          setTitle(event.target.value);
          change({ title: event.target.value.trim() || DEFAULT_TITLE });
        }}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          event.preventDefault(); // or the editor also gets the key
          editor?.commands.focus("start");
        }}
      />
      <p className="mt-1 mb-3 font-mono text-mono-sm text-on-surface-variant tabular-nums">
        {formatEdited(note.updatedAt)} · {words} {words === 1 ? "word" : "words"}
      </p>

      <EditorContent
        editor={editor}
        className="flex flex-1 flex-col rounded-lg border border-outline-variant bg-card p-4"
      />
      {editor && <Toolbar editor={editor} />}
    </div>
  );
}
