import { useCallback, useEffect, useRef, useState } from "react";

import { getDatabase } from "../db/database";
import { createNote, deleteNote, searchNotes, type Note } from "../db/notes";

/** The notes that match the search, and the actions that change them. */
export function useNotes(query: string) {
  const [notes, setNotes] = useState<Note[]>(); // undefined while loading
  const [error, setError] = useState<string>();

  const latest = useRef(0);

  /** Runs one action, then reads the list again. */
  const run = useCallback(async (action?: (db: Awaited<ReturnType<typeof getDatabase>>) => unknown) => {
    try {
      const db = await getDatabase();
      const request = ++latest.current;
      await action?.(db);
      const found = await searchNotes(db, query);
      if (request !== latest.current) return; // a newer search replaced this one
      setNotes(found);
      setError(undefined);
    } catch (reason) {
      setError(String(reason));
    }
  }, [query]);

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
