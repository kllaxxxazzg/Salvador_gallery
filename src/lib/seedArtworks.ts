import type Database from "better-sqlite3";
import { mockArtworks } from "@/lib/mockArtworks";
import { DEFAULT_AUTHOR_BIO } from "@/lib/authors";

export function seedArtworksIfEmpty(sqlite: Database.Database) {
  const { c: count } = sqlite.prepare("SELECT COUNT(*) as c FROM artworks").get() as {
    c: number;
  };
  if (count > 0) return;

  const insertAuthor = sqlite.prepare(`
    INSERT OR IGNORE INTO authors (id, name, bio)
    VALUES (?, ?, ?)
  `);

  const artists = new Map<string, string>();
  for (const art of mockArtworks) {
    if (!artists.has(art.artistId)) {
      artists.set(art.artistId, art.artistName ?? "Художник");
    }
  }

  for (const [id, name] of artists) {
    insertAuthor.run(id, name, DEFAULT_AUTHOR_BIO);
  }

  const insertArtwork = sqlite.prepare(`
    INSERT INTO artworks (id, title, price, image, category, available, views, artist_id)
    VALUES (?, ?, ?, ?, ?, ?, 0, ?)
  `);

  const seed = sqlite.transaction(() => {
    for (const art of mockArtworks) {
      insertArtwork.run(
        art.id,
        art.title,
        art.price,
        art.image,
        art.category,
        art.available ? 1 : 0,
        art.artistId
      );
    }
  });

  seed();
}
