import Database from "@tauri-apps/plugin-sql";

/** Must agree with `URL` in `src-tauri/src/database.rs`. */
const DATABASE_URL = "sqlite:mashi.db";

/** The part of the SQL plugin that the app uses. Tests supply their own. */
export interface SqlDatabase {
  execute(query: string, values?: unknown[]): Promise<unknown>;
  select<T>(query: string, values?: unknown[]): Promise<T>;
}

let connection: Promise<SqlDatabase> | undefined;

export function getDatabase(): Promise<SqlDatabase> {
  connection ??= Database.load(DATABASE_URL).catch((error) => {
    connection = undefined; // permit a second try
    throw error;
  });
  return connection;
}
