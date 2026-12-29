import { useCallback, useEffect, useRef, useState } from "react";

import { getDatabase } from "../db/database";
import { createNote, deleteNote, searchNotes, type Note } from "../db/notes";
import { savesDone } from "../editor/autosave";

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
      await savesDone(); // show the text that the editor just saved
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
    /** Returns the new note, or nothing after an error. */
    create: async () => {
      try {
        return await createNote(await getDatabase());
      } catch (reason) {
        setError(String(reason));
      }
    },
    remove: (id: string) => run((db) => deleteNote(db, id)),
  };
}
