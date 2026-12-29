import { useCallback, useEffect, useState } from "react";

import { getDatabase } from "../db/database";
import { createNote, deleteNote, listNotes, type Note } from "../db/notes";

/** The note list and the actions that change it. */
export function useNotes() {
  const [notes, setNotes] = useState<Note[]>(); // undefined while loading
  const [error, setError] = useState<string>();

  /** Runs one action, then reads the list again. */
  const run = useCallback(async (action?: (db: Awaited<ReturnType<typeof getDatabase>>) => unknown) => {
    try {
      const db = await getDatabase();
      await action?.(db);
      setNotes(await listNotes(db));
      setError(undefined);
    } catch (reason) {
      setError(String(reason));
    }
  }, []);

  useEffect(() => {
    void run();
  }, [run]);

  return {
    notes,
    error,
    create: () => run((db) => createNote(db)),
    remove: (id: string) => run((db) => deleteNote(db, id)),
  };
}
