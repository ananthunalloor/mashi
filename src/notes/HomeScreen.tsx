import { PenLine } from "lucide-react";

import { AppShell } from "../components/AppShell";
import { Card } from "../components/ui/Card";
import { ThemeButton } from "../theme/ThemeButton";
import { NoteCard } from "./NoteCard";
import { SearchBar } from "./SearchBar";
import { useNotes } from "./useNotes";

type Props = {
  query: string;
  onQueryChange: (query: string) => void;
  onOpen: (noteId: string) => void;
};

export function HomeScreen({ query, onQueryChange, onOpen }: Props) {
  const { notes, error, create, remove } = useNotes(query);
  const searching = query.trim() !== "";

  async function createAndOpen() {
    const note = await create();
    if (!note) return;
    onQueryChange(""); // an empty note does not match a search
    onOpen(note.id);
  }

  return (
    <AppShell actions={<ThemeButton />}>
      {error && (
        <p role="alert" className="mb-3 text-body-md text-error">
          {error}
        </p>
      )}

      <SearchBar value={query} onChange={onQueryChange} />

      {notes?.length === 0 && searching && (
        <p role="status" className="text-body-md text-on-surface-variant">
          No notes match your search.
        </p>
      )}

      {notes?.length === 0 && !searching && (
        <Card>
          <h2 className="text-title-md">No notes yet</h2>
          <p className="mt-1 text-body-md text-on-surface-variant">
            Your voice and notes never leave your device.
          </p>
        </Card>
      )}

      {/* The bottom space keeps the last card above the new-note button. */}
      <ul className="space-y-3 pb-20">
        {notes?.map((note) => (
          <li key={note.id}>
            <NoteCard note={note} onOpen={() => onOpen(note.id)} onDelete={() => remove(note.id)} />
          </li>
        ))}
      </ul>

      <button
        type="button"
        aria-label="New text note"
        onClick={createAndOpen}
        className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] inline-flex size-14 items-center justify-center rounded-full bg-primary-container text-on-primary-container shadow-lg active:opacity-80"
      >
        <PenLine aria-hidden className="size-6" />
      </button>
    </AppShell>
  );
}
