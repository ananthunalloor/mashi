// @vitest-environment node
import { readFileSync } from "node:fs";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { SqlDatabase } from "./database";
import * as notes from "./notes";

/** A real SQLite database in memory, with the same migration as the app. */
function testDatabase(): SqlDatabase {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON"); // the app's SQL plugin also sets this
  db.exec(readFileSync("src-tauri/migrations/001_init.sql", "utf8"));
  const named = (values: unknown[]) =>
    Object.fromEntries(values.map((v, i) => [`$${i + 1}`, v as SQLInputValue]));
  return {
    execute: async (query, values = []) => db.prepare(query).run(named(values)),
    select: async <T>(query: string, values: unknown[] = []) =>
      db.prepare(query).all(named(values)) as T,
  };
}

describe("notes", () => {
  let db: SqlDatabase;

  beforeEach(() => {
    vi.useFakeTimers({ now: 1000 });
    db = testDatabase();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("creates a note with default values", async () => {
    const note = await notes.createNote(db);
    expect(await notes.getNote(db, note.id)).toEqual(note);
    expect(note.title).toBe("Untitled Note");
  });

  it("lists the newest change first", async () => {
    const first = await notes.createNote(db, { title: "first" });
    vi.setSystemTime(2000);
    await notes.createNote(db, { title: "second" });
    vi.setSystemTime(3000);
    await notes.updateNote(db, first.id, { title: "first", markdown: "# New" });

    const list = await notes.listNotes(db);
    expect(list.map((n) => n.title)).toEqual(["first", "second"]);
    expect(list[0]).toMatchObject({ markdown: "# New", createdAt: 1000, updatedAt: 3000 });
  });

  it("deletes the revisions with the note", async () => {
    const note = await notes.createNote(db);
    await notes.addRevision(db, {
      noteId: note.id,
      source: "voice_raw",
      rawText: "helo",
      fixedText: null,
    });
    expect(await notes.listRevisions(db, note.id)).toHaveLength(1);

    await notes.deleteNote(db, note.id);
    expect(await notes.getNote(db, note.id)).toBeNull();
    expect(await notes.listRevisions(db, note.id)).toEqual([]);
  });
});
