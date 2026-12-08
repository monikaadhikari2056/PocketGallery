
import { sqliteTable, integer, text } from 'drizzle-orm/sqlite-core';

export const favourites = sqliteTable('favourites', {
  id: integer('id').primaryKey(),
  title: text('title').notNull(),
  artist: text('artist'),
  creationDate: text('creation_date'),
  description: text('description'),
  imageUrl: text('image_url'),
  localImagePath: text('local_image_path'),
  artworkJson: text('artwork_json').notNull(),
});

export type Favourite = typeof favourites.$inferSelect;
