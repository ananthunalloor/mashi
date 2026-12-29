-- Never change a migration after release. Add a new file.
CREATE TABLE notes (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL DEFAULT 'Untitled Note',
    current_markdown TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
);

CREATE TABLE note_revisions (
    id TEXT PRIMARY KEY,
    note_id TEXT NOT NULL,
    source_type TEXT NOT NULL CHECK (source_type IN ('voice_raw', 'voice_live_fix', 'ai_grammar_fix', 'manual_restore')),
    raw_text TEXT,
    fixed_text TEXT,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (note_id) REFERENCES notes (id) ON DELETE CASCADE
);

CREATE INDEX idx_notes_updated_at ON notes (updated_at DESC);
CREATE INDEX idx_revisions_note_id ON note_revisions (note_id, created_at DESC);
