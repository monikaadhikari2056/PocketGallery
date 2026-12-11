# PocketGallery – Design Decision Records

## Project Overview

PocketGallery is a mobile application developed using
React Native, Expo and TypeScript.

The application allows users to manage personal photos
and explore artworks from the Cleveland Museum of Art.

The main design goals are simplicity, usability,
accessibility and consistency.

## DDR 01 – Application Navigation

- Need: Easy navigation between different screens.
- Options: Side menu, bottom navigation, or separate buttons.
- Choice: Bottom navigation.
- Why: Users can easily access the main features.
- Cost: Uses some screen space.
- Code: App.tsx
- Evidence: Explore Art, My Gallery and Settings tabs.

## DDR 02 – Gallery Layout

- Need: Display multiple images clearly.
- Options: List layout or grid layout.
- Choice: Two-column grid layout.
- Why: Users can see more images at the same time.
- Cost: Less space for individual images.
- Code: PersonalGallery.tsx, screens/ExploreScreen.tsx
- Evidence: Gallery grid displayed in the application.

## DDR 03 – Photo Selection

- Need: Add personal photos to the gallery.
- Options: Single or multiple photo selection.
- Choice: Multiple photo selection.
- Why: Saves time when adding several photos.
- Cost: Requires photo library permissions.
- Code: PersonalGallery.tsx
- Evidence: Multiple photo selection Git commit.

## DDR 04 – Camera Feature

- Need: Allow users to take new photos.
- Options: External camera or integrated camera feature.
- Choice: Integrated camera feature.
- Why: Users can take photos directly from the app.
- Cost: Requires camera permission.
- Code: PersonalGallery.tsx
- Evidence: Camera photo capture Git commit.

## DDR 05 – Image Preview

- Need: View images in a larger size.
- Options: Small preview or full-screen preview.
- Choice: Full-screen preview.
- Why: Improves image visibility.
- Cost: Requires an additional preview interface.
- Code: PersonalGallery.tsx
- Evidence: Full-screen photo preview Git commit.

## DDR 06 – Photo Deletion

- Need: Remove unwanted photos.
- Options: Keep all photos or allow deletion.
- Choice: Allow photo deletion.
- Why: Gives users control over their gallery.
- Cost: Requires additional deletion logic.
- Code: PersonalGallery.tsx
- Evidence: Photo deletion feature Git commit.

## DDR 07 – Persistent Photo Storage

- Need: Keep photos after closing the application.
- Options: Temporary memory or persistent storage.
- Choice: Persistent local storage.
- Why: Users do not need to add their photos again.
- Cost: Uses device storage.
- Code: PersonalGallery.tsx
- Evidence: Persistent photo storage Git commit.

## DDR 08 – Photo Sharing

- Need: Allow users to share personal photos.
- Options: No sharing or native sharing.
- Choice: Native sharing feature.
- Why: Makes sharing easier.
- Cost: Requires an additional Expo feature.
- Code: PersonalGallery.tsx
- Evidence: Photo sharing feature Git commit.

## DDR 09 – Museum API

- Need: Access museum artworks.
- Options: Static images or external API.
- Choice: Cleveland Museum of Art API.
- Why: Provides a large collection of artworks.
- Cost: Requires internet access for new artworks.
- Code: services/artApi.ts
- Evidence: Museum artworks displayed in Explore Art.

## DDR 10 – Artwork Search

- Need: Find specific artworks.
- Options: Manual browsing or keyword search.
- Choice: Keyword search.
- Why: Helps users find artworks quickly.
- Cost: Requires API requests.
- Code: screens/ExploreScreen.tsx, services/artApi.ts
- Evidence: Search field, Search and Clear buttons.

## DDR 11 – Pagination

- Need: Load artworks efficiently.
- Options: Load all artworks or load in smaller groups.
- Choice: Load 20 artworks at a time.
- Why: Reduces initial loading time.
- Cost: Users need to load additional results.
- Code: screens/ExploreScreen.tsx, services/artApi.ts
- Evidence: Load More feature Git commit.

## DDR 12 – Artwork Details

- Need: Display additional artwork information.
- Options: Show everything in the grid or a detail view.
- Choice: Separate artwork detail view.
- Why: Keeps the gallery interface simple.
- Cost: Requires additional interface logic.
- Code: screens/ExploreScreen.tsx
- Evidence: Artwork details feature Git commit.

## DDR 13 – Favourite Artworks

- Need: Save preferred artworks.
- Options: Temporary favourites or persistent favourites.
- Choice: Persistent favourites using SQLite and Drizzle.
- Why: Users can access saved favourites later.
- Cost: Requires database management.
- Code: db/database.ts, db/schema.ts,
  screens/ExploreScreen.tsx
- Evidence: Favourites and SQLite storage Git commits.

## DDR 14 – Offline Storage

- Need: Access saved content without internet.
- Options: Online-only access or local storage.
- Choice: Local storage for saved content.
- Why: Improves availability without internet.
- Cost: Uses additional device storage.
- Code: db/database.ts, screens/ExploreScreen.tsx
- Evidence: Offline artwork storage Git commit.
- Testing: Verify saved content in airplane mode.

## DDR 15 – Accessibility

- Need: Support different user accessibility needs.
- Options: Fixed appearance or adjustable settings.
- Choice: Large text and high contrast settings.
- Why: Improves readability and usability.
- Cost: Requires additional styling and testing.
- Code: App.tsx, screens/ExploreScreen.tsx,
  PersonalGallery.tsx
- Evidence: Large text and high contrast interface.

## DDR 16 – Persistent Accessibility Settings

- Need: Remember user accessibility preferences.
- Options: Reset settings or save settings locally.
- Choice: Persistent accessibility settings.
- Why: Users do not need to change settings every time.
- Cost: Requires additional storage logic.
- Code: App.tsx
- Evidence: Persistent accessibility settings Git commit.

## Conclusion

The design decisions focus on creating a simple,
accessible and user-friendly mobile application.

The application combines personal photo management,
museum artwork exploration, local storage and
accessibility features.