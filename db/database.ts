import * as SQLite from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { eq } from 'drizzle-orm';
import * as FileSystem from 'expo-file-system/legacy';

import { favourites } from './schema';

const sqlite = SQLite.openDatabaseSync('pocketgallery.db');

export const db = drizzle(sqlite);

const IMAGE_FOLDER =
  FileSystem.documentDirectory + 'FavouriteArtworks/';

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

// Create a folder for offline artwork images
async function initializeImageFolder() {
  if (!FileSystem.documentDirectory) {
    throw new Error('Local storage is unavailable.');
  }

  const folder = await FileSystem.getInfoAsync(
    IMAGE_FOLDER
  );

  if (!folder.exists) {
    await FileSystem.makeDirectoryAsync(
      IMAGE_FOLDER,
      { intermediates: true }
    );
  }
}

// Download artwork image to the phone
export async function downloadArtworkImage(
  id: number,
  imageUrl: string
) {
  await initializeImageFolder();

  const localPath = IMAGE_FOLDER + id + '.jpg';

  const existing = await FileSystem.getInfoAsync(
    localPath
  );

  if (existing.exists) {
    return localPath;
  }

  try {
    const result = await FileSystem.downloadAsync(
      imageUrl,
      localPath
    );

    if (result.status < 200 || result.status >= 300) {
      throw new Error('Unable to download artwork image.');
    }

    return result.uri;
  } catch (error) {
    await FileSystem.deleteAsync(localPath, {
      idempotent: true,
    });

    throw error;
  }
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

 
if (artwork.id === undefined) {
  throw new Error('Artwork ID is missing.');
}

let localImagePath = artwork.localImagePath || null;

if (artwork.imageUrl) {
  localImagePath = await downloadArtworkImage(
    artwork.id,
    artwork.imageUrl
  );
}
  
  const savedArtwork = {
    ...artwork,
    localImagePath: localImagePath,
  };

  await db
    .insert(favourites)
    .values(savedArtwork)
    .onConflictDoUpdate({
      target: favourites.id,
      set: savedArtwork,
    });
}

// Remove a saved artwork
export async function removeFavourite(id: number) {
  await initializeDatabase();

  const saved = await db
    .select()
    .from(favourites)
    .where(eq(favourites.id, id));

  await db
    .delete(favourites)
    .where(eq(favourites.id, id));

  const localPath = saved[0]?.localImagePath;

  if (localPath) {
    try {
      await FileSystem.deleteAsync(localPath, {
        idempotent: true,
      });
    } catch (error) {
      console.warn('Unable to remove local image:', error);
    }
  }
}