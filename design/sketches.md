# Pocket Gallery - UI Design Sketches

## Project Overview

Pocket Gallery is a mobile application developed using
React Native, Expo and TypeScript.

The application allows users to explore museum artworks,
save favourite artworks and manage personal photos.

The main design goals are simplicity, accessibility,
usability and efficient data usage.

## Screen 1: Explore

```
+--------------------------------+
|         Pocket Gallery         |
|                                |
| [ Search artworks...         ] |
| [ Search ]       [ Clear ]     |
|                                |
| [ Artwork 1 ]  [ Artwork 2 ]   |
|     Title          Title       |
|                                |
| [ Artwork 3 ]  [ Artwork 4 ]   |
|     Title          Title       |
|                                |
|          [ Load More ]         |
|                                |
| Explore | Favourites | Settings|
+--------------------------------+
```

Purpose:
- Browse museum artworks.
- Search for specific artworks.
- Load additional artworks.
- Display artworks in a grid layout.

## Screen 2: Artwork Details

```
+--------------------------------+
| < Back                         |
|                                |
|         Artwork Image          |
|                                |
| Artwork Title                  |
| Artist Name                    |
| Creation Date                  |
| Description                    |
|                                |
|     [ Save to Favourites ]     |
+--------------------------------+
```

Purpose:
- Display detailed artwork information.
- Allow users to view artwork images.
- Save interesting artworks to favourites.

## Screen 3: Favourites

```
+--------------------------------+
|         My Favourites          |
|                                |
| [ Image ] Artwork Title        |
|           [ Remove ]           |
|                                |
| [ Image ] Artwork Title        |
|           [ Remove ]           |
|                                |
| Explore | Favourites | Settings|
+--------------------------------+
```

Purpose:
- Display saved favourite artworks.
- Remove unwanted favourites.
- Support access to locally saved content.

## Screen 4: Settings

```
+--------------------------------+
|            Settings            |
|                                |
| Large Text          [ ON/OFF ] |
|                                |
| High Contrast       [ ON/OFF ] |
|                                |
| Data Saver          [ ON/OFF ] |
|                                |
| Explore | Favourites | Settings|
+--------------------------------+
```

Purpose:
- Improve application accessibility.
- Allow users to adjust text size.
- Provide high contrast colours.
- Reduce unnecessary mobile data usage.

## Screen 5: My Gallery

```
+--------------------------------+
|           My Gallery           |
|                                |
| [ Add Photos ] [ Take Photo ]  |
|                                |
| [ Photo 1 ]    [ Photo 2 ]     |
|                                |
| [ Photo 3 ]    [ Photo 4 ]     |
|                                |
| Select a photo to view it.     |
|                                |
| [ Share ]       [ Delete ]     |
|                                |
| Explore Art | My Gallery | Settings
+--------------------------------+
```

Purpose:
- Add personal photos.
- Capture photos using the camera.
- View personal photos.
- Share and delete photos.
- Keep personal photos in local storage.

## Initial Design Decisions

- Large text and high contrast support Raili.
- Large buttons improve accessibility.
- Bottom navigation supports one-handed use.
- Data saver mode supports Mikko.
- Load More reduces unnecessary data usage.
- Favourites are stored locally.
- Grid layouts make browsing easier.
- Simple navigation improves usability.
- Local storage supports offline access to saved content.
- Clear button labels help users understand available actions.

## Accessibility Considerations

The application design considers users with different
accessibility needs.

The main accessibility features are:

- Adjustable text size.
- High contrast colours.
- Large touch targets.
- Clear button labels.
- Consistent navigation.
- Persistent accessibility preferences.

## Data Usage Considerations

The application aims to reduce unnecessary data usage.

The design includes:

- Loading artworks in smaller groups.
- Loading additional artworks when requested.
- Data saver settings.
- Local storage for favourite artworks.
- Offline access to saved content.

## Final Navigation Design

The initial design included Explore, Favourites
and Settings as the main navigation options.

The final application uses three main navigation tabs:

- Explore Art
- My Gallery
- Settings

The Favourites feature is accessible from the
Explore Art screen.

This change allows users to access both museum
artworks and personal photos easily.

## Design Process Note

The original four sketches were prepared before
implementing the museum artwork screens.

An earlier personal photo gallery prototype
already existed.

The My Gallery sketch and final navigation notes
were added later to document the developed application.

The design evolved during development to improve
navigation, accessibility and usability.

## Conclusion

The Pocket Gallery interface is designed to be
simple, accessible and easy to use.

The sketches describe the main screens, navigation,
accessibility features and data usage considerations.