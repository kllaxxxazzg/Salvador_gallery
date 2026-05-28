import type Database from "better-sqlite3";
import { DEFAULT_AUTHOR_BIO } from "@/lib/authors";

export function ensureAuthorsTable(sqlite: Database.Database) {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS authors (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      image TEXT,
      bio TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  const { c } = sqlite.prepare("SELECT COUNT(*) as c FROM authors").get() as { c: number };
  if (c > 0) return;

  sqlite.exec(`
    INSERT OR IGNORE INTO authors (id, name, image, bio)
    SELECT DISTINCT
      u.id,
      COALESCE(u.name, 'Художник'),
      u.image,
      COALESCE(u.bio, '${DEFAULT_AUTHOR_BIO.replace(/'/g, "''")}')
    FROM users u
    WHERE u.id IN (SELECT DISTINCT artist_id FROM artworks)
  `);
}
