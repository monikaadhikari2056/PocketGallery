
import * as SQLite from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { eq } from 'drizzle-orm';

import { favourites } from './schema';

const sqlite = SQLite.openDatabaseSync('pocketgallery.db');

export const db = drizzle(sqlite);

// Create the database table
export async function initializeDatabase() {
  await sqlite.execAsync(`
    CREATE TABLE IF NOT EXISTS favourites (
      id INTEGER PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      artist TEXT,
      creation_date TEXT,
      description TEXT,
      image_url TEXT,
      local_image_path TEXT,
      artwork_json TEXT NOT NULL
    );
  `);
}

// Read all saved artworks
export async function getFavourites() {
  await initializeDatabase();

  return await db.select().from(favourites);
}

// Save an artwork
export async function saveFavourite(
  artwork: typeof favourites.$inferInsert
) {
  await initializeDatabase();

  await db
    .insert(favourites)
    .values(artwork)
    .onConflictDoUpdate({
      target: favourites.id,
      set: artwork,
    });
}

// Remove a saved artwork
export async function removeFavourite(id: number) {
  await initializeDatabase();

  await db
    .delete(favourites)
    .where(eq(favourites.id, id));
}
