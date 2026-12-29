import { Trash2 } from "lucide-react";
import { useState } from "react";

import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { IconButton } from "../components/ui/IconButton";
import type { Note } from "../db/notes";
import { formatEdited, plainPreview } from "./format";

type Props = { note: Note; onOpen: () => void; onDelete: () => void };

export function NoteCard({ note, onOpen, onDelete }: Props) {
  const [confirming, setConfirming] = useState(false);
  const preview = plainPreview(note.markdown);

  return (
    <Card className="relative">
      {/* Covers the card, so that a tap anywhere opens the note. */}
      <button
        type="button"
        aria-label={`Open ${note.title}`}
        className="absolute inset-0 rounded-lg"
        onClick={onOpen}
      />
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="truncate text-title-md">{note.title || "Untitled Note"}</h2>
          <p className="mt-1 line-clamp-2 break-words text-body-md text-on-surface-variant">
            {preview || "No text"}
          </p>
          <p className="mt-2 font-mono text-mono-sm text-on-surface-variant tabular-nums">
            {formatEdited(note.updatedAt)}
          </p>
        </div>
        <IconButton
          icon={Trash2}
          label="Delete note"
          className="relative -mt-2 -mr-2 shrink-0"
          onClick={() => setConfirming(true)}
        />
      </div>

      {confirming && (
        <div role="alertdialog" aria-label="Delete this note?" className="relative mt-3 flex items-center justify-end gap-2">
          <p className="mr-auto text-label-lg">Delete this note?</p>
          <Button variant="secondary" onClick={() => setConfirming(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onDelete}>
            Delete
          </Button>
        </div>
      )}
    </Card>
  );
}
