use tauri_plugin_sql::{Migration, MigrationKind};

/// Must agree with `DATABASE_URL` in `src/db/database.ts`.
pub const URL: &str = "sqlite:mashi.db";

pub fn migrations() -> Vec<Migration> {
    vec![Migration {
        version: 1,
        description: "notes and note revisions",
        sql: include_str!("../migrations/001_init.sql"),
        kind: MigrationKind::Up,
    }]
}
