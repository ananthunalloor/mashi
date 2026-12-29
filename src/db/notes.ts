import type { SqlDatabase } from "./database";

export interface Note {
  id: string;
  title: string;
  markdown: string;
  createdAt: number;
  updatedAt: number;
}

export type RevisionSource =
  | "voice_raw"
  | "voice_live_fix"
  | "ai_grammar_fix"
  | "manual_restore";

export interface Revision {
  id: string;
  noteId: string;
  source: RevisionSource;
  rawText: string | null;
  fixedText: string | null;
  createdAt: number;
}

const DEFAULT_TITLE = "Untitled Note";

const NOTE_COLUMNS = `id, title, current_markdown AS markdown,
  created_at AS createdAt, updated_at AS updatedAt`;

export async function createNote(
  db: SqlDatabase,
  content: { title?: string; markdown?: string } = {},
): Promise<Note> {
  const now = Date.now();
  const note: Note = {
    id: crypto.randomUUID(),
    title: content.title ?? DEFAULT_TITLE,
    markdown: content.markdown ?? "",
    createdAt: now,
    updatedAt: now,
  };
  await db.execute(
    `INSERT INTO notes (id, title, current_markdown, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5)`,
    [note.id, note.title, note.markdown, note.createdAt, note.updatedAt],
  );
  return note;
}

export async function getNote(db: SqlDatabase, id: string): Promise<Note | null> {
  const rows = await db.select<Note[]>(
    `SELECT ${NOTE_COLUMNS} FROM notes WHERE id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

/** Newest change first. */
export function listNotes(db: SqlDatabase): Promise<Note[]> {
  return db.select<Note[]>(`SELECT ${NOTE_COLUMNS} FROM notes ORDER BY updated_at DESC`);
}

/**
 * Notes that contain every word in the title or the text. Newest change first.
 * LIKE ignores the letter case of English letters only.
 */
export function searchNotes(db: SqlDatabase, query: string): Promise<Note[]> {
  const words = query.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return listNotes(db);

  const conditions = words.map(
    (_, i) => `(title LIKE $${i + 1} ESCAPE '\\' OR current_markdown LIKE $${i + 1} ESCAPE '\\')`,
  );
  return db.select<Note[]>(
    `SELECT ${NOTE_COLUMNS} FROM notes WHERE ${conditions.join(" AND ")} ORDER BY updated_at DESC`,
    // A typed % or _ is normal text, not a wildcard.
    words.map((word) => `%${word.replace(/[\\%_]/g, "\\$&")}%`),
  );
}

export async function updateNote(
  db: SqlDatabase,
  id: string,
  content: { title: string; markdown: string },
): Promise<void> {
  await db.execute(
    `UPDATE notes SET title = $1, current_markdown = $2, updated_at = $3 WHERE id = $4`,
    [content.title, content.markdown, Date.now(), id],
  );
}

/** Also deletes the revisions of the note (ON DELETE CASCADE). */
export async function deleteNote(db: SqlDatabase, id: string): Promise<void> {
  await db.execute(`DELETE FROM notes WHERE id = $1`, [id]);
}

export async function addRevision(
  db: SqlDatabase,
  revision: Omit<Revision, "id" | "createdAt">,
): Promise<void> {
  await db.execute(
    `INSERT INTO note_revisions (id, note_id, source_type, raw_text, fixed_text, created_at)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      crypto.randomUUID(),
      revision.noteId,
      revision.source,
      revision.rawText,
      revision.fixedText,
      Date.now(),
    ],
  );
}

/** Newest first. */
export function listRevisions(db: SqlDatabase, noteId: string): Promise<Revision[]> {
  return db.select<Revision[]>(
    `SELECT id, note_id AS noteId, source_type AS source, raw_text AS rawText,
       fixed_text AS fixedText, created_at AS createdAt
     FROM note_revisions WHERE note_id = $1 ORDER BY created_at DESC`,
    [noteId],
  );
}
