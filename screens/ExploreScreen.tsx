import React, { useEffect, useState, useRef } from 'react';

import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  Keyboard,
  Modal,
  ScrollView,
  Alert,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  getFavourites,
  saveFavourite,
  removeFavourite,
} from '../db/database';

import { Artwork, searchArtworks } from '../services/artApi';

const PAGE_SIZE = 20;
const FAVOURITES_KEY = 'PocketGalleryFavourites';

type ExploreScreenProps = {
  largeText?: boolean;
  highContrast?: boolean;
};

type SavedArtwork = Artwork & {
  localImagePath?: string | null;
};

export default function ExploreScreen({
  largeText = false,
  highContrast = false,
}: ExploreScreenProps) {
  const styles = createStyles(largeText, highContrast);

  const accentColor = highContrast
    ? '#ffff00'
    : '#4169E1';

  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [moreError, setMoreError] = useState('');
  const [query, setQuery] = useState('');
  const [lastQuery, setLastQuery] = useState('');
  const [hasMore, setHasMore] = useState(true);
  const [offset, setOffset] = useState(0);

  const requestController =
    useRef<AbortController | null>(null);

  const [selectedArtwork, setSelectedArtwork] =
    useState<SavedArtwork | null>(null);

  const [favourites, setFavourites] =
    useState<SavedArtwork[]>([]);

  const [showFavourites, setShowFavourites] =
    useState(false);

  const [favouritesReady, setFavouritesReady] =
    useState(false);

  const [savingFavourite, setSavingFavourite] =
    useState(false);

  const [favouritesError, setFavouritesError] =
    useState('');

  // Convert an artwork into a database record
  function toRecord(artwork: Artwork) {
    return {
      id: artwork.id,
      title: artwork.title,
      artist:
        artwork.creators?.[0]?.description ||
        'Unknown artist',
      creationDate: artwork.creation_date || null,
      description: artwork.description || null,
      imageUrl: artwork.images?.web?.url || null,
      artworkJson: JSON.stringify(artwork),
    };
  }

  // Read saved artworks from SQLite
  async function refreshFavourites() {
    const rows = await getFavourites();

    const savedArtworks: SavedArtwork[] = rows.map(
      (row) => ({
        ...(JSON.parse(row.artworkJson) as Artwork),
        localImagePath: row.localImagePath,
      })
    );

    setFavourites(savedArtworks);

    return savedArtworks;
  }

  // Load favourites and migrate old saved data
  async function loadFavourites() {
    setFavouritesReady(false);
    setFavouritesError('');

    try {
      const saved = await AsyncStorage.getItem(
        FAVOURITES_KEY
      );

      if (saved) {
        const oldFavourites: Artwork[] =
          JSON.parse(saved);

        for (const artwork of oldFavourites) {
          await saveFavourite(toRecord(artwork));
        }

        await AsyncStorage.removeItem(
          FAVOURITES_KEY
        );
      }

      await refreshFavourites();

      setFavouritesReady(true);
    } catch {
      setFavouritesError(
        'Unable to load favourites. Please try again.'
      );
    }
  }

  useEffect(() => {
    loadFavourites();
  }, []);

  // Save or remove a favourite
  async function toggleFavourite(
    artwork: SavedArtwork
  ) {
    if (!favouritesReady || savingFavourite) return;

    const exists = favourites.some(
      (item) => item.id === artwork.id
    );

    if (exists) {
      Alert.alert(
        'Remove Favourite',
        'Do you want to remove this artwork from your favourites?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Remove',
            style: 'destructive',
            onPress: () => updateFavourite(artwork, true),
          },
        ]
      );
    } else {
      await updateFavourite(artwork, false);
    }
  }

  async function updateFavourite(
    artwork: SavedArtwork,
    remove: boolean
  ) {
    setSavingFavourite(true);

    try {
      if (remove) {
        await removeFavourite(artwork.id);

        await refreshFavourites();

        setSelectedArtwork((previous) =>
          previous?.id === artwork.id
            ? {
                ...previous,
                localImagePath: null,
              }
            : previous
        );

        Alert.alert(
          'Removed',
          'Artwork removed from favourites.'
        );
      } else {
        await saveFavourite(toRecord(artwork));

        const savedArtworks =
          await refreshFavourites();

        const savedArtwork = savedArtworks.find(
          (item) => item.id === artwork.id
        );

        if (savedArtwork) {
          setSelectedArtwork((previous) =>
            previous?.id === artwork.id
              ? savedArtwork
              : previous
          );
        }

        Alert.alert(
          'Saved',
          savedArtwork?.localImagePath
            ? 'Artwork saved to favourites for offline viewing.'
            : 'Artwork saved. Its image may require internet access.'
        );
      }
    } catch {
      Alert.alert(
        'Error',
        'Unable to update favourites. Please try again.'
      );
    } finally {
      setSavingFavourite(false);
    }
  }

  // Load artworks and cancel old API requests
  async function loadArtworks(
    searchText: string = ''
  ) {
    requestController.current?.abort();

    const controller = new AbortController();

    requestController.current = controller;

    setLoading(true);
    setLoadingMore(false);
    setError('');
    setMoreError('');
    setLastQuery(searchText);
    setOffset(0);
    setHasMore(true);

    try {
      const data = await searchArtworks(
        searchText,
        0,
        PAGE_SIZE,
        controller.signal
      );

      if (controller.signal.aborted) return;

      setArtworks(data);
      setOffset(data.length);
      setHasMore(data.length === PAGE_SIZE);
    } catch {
      if (controller.signal.aborted) return;

      setError(
        'Unable to load artworks. Check your internet connection.'
      );
    } finally {
      if (
        requestController.current === controller
      ) {
        requestController.current = null;
        setLoading(false);
      }
    }
  }

  // Load more artworks
  async function loadMoreArtworks() {
    if (
      loading ||
      loadingMore ||
      !hasMore ||
      requestController.current
    ) {
      return;
    }

    const controller = new AbortController();

    requestController.current = controller;

    setLoadingMore(true);
    setMoreError('');

    try {
      const data = await searchArtworks(
        lastQuery,
        offset,
        PAGE_SIZE,
        controller.signal
      );

      if (controller.signal.aborted) return;

      setArtworks((previous) => {
        const existingIds = new Set(
          previous.map((item) => item.id)
        );

        return [
          ...previous,
          ...data.filter(
            (item) => !existingIds.has(item.id)
          ),
        ];
      });

      setOffset(
        (previous) => previous + data.length
      );

      setHasMore(data.length === PAGE_SIZE);
    } catch {
      if (controller.signal.aborted) return;

      setMoreError(
        'Unable to load more artworks. Please try again.'
      );
    } finally {
      if (
        requestController.current === controller
      ) {
        requestController.current = null;
        setLoadingMore(false);
      }
    }
  }

  // Load initial artworks
  useEffect(() => {
    loadArtworks();

    return () => {
      requestController.current?.abort();
      requestController.current = null;
    };
  }, []);

  // Search artworks
  function handleSearch() {
    Keyboard.dismiss();

    loadArtworks(query.trim());
  }

  // Clear the search
  function clearSearch() {
    setQuery('');

    Keyboard.dismiss();

    loadArtworks();
  }

  // Use local images when available
  function getImageUri(artwork: SavedArtwork) {
    return (
      artwork.localImagePath ||
      artwork.images?.web?.url ||
      null
    );
  }

  // Display artwork image or fallback message
  function ArtworkImage({
    artwork,
    details = false,
  }: {
    artwork: SavedArtwork;
    details?: boolean;
  }) {
    const uri = getImageUri(artwork);

    const [imageError, setImageError] =
      useState(false);

    useEffect(() => {
      setImageError(false);
    }, [uri]);

    const imageStyle = details
      ? styles.detailsImage
      : styles.image;

    if (!uri || imageError) {
      return (
        <View
          style={[
            imageStyle,
            styles.imagePlaceholder,
          ]}
        >
          <Text style={styles.message}>
            Image unavailable
          </Text>
        </View>
      );
    }

    return (
      <Image
        source={{ uri }}
        style={imageStyle}
        resizeMode={details ? 'contain' : 'cover'}
        accessible={true}
        accessibilityLabel={artwork.title}
        onError={() => setImageError(true)}
      />
    );
  }

  // Display an artwork card
  function renderArtwork({
    item,
  }: {
    item: SavedArtwork;
  }) {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => setSelectedArtwork(item)}
        accessibilityRole="button"
        accessibilityLabel={
          `View details of ${item.title}`
        }
      >
        <ArtworkImage artwork={item} />

        <Text style={styles.artTitle}>
          {item.title || 'Untitled artwork'}
        </Text>

        <Text style={styles.artist}>
          {item.creators?.[0]?.description ||
            'Unknown artist'}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Pocket Gallery
      </Text>

      <Text style={styles.subtitle}>
        Explore the Cleveland Museum of Art
      </Text>

      <TouchableOpacity
        style={styles.favouriteButton}
        onPress={() => {
          Keyboard.dismiss();

          setShowFavourites(
            (previous) => !previous
          );
        }}
        accessibilityRole="button"
        accessibilityLabel={
          showFavourites
            ? 'Return to Explore Art'
            : 'Open saved favourites'
        }
      >
        <Text style={styles.buttonText}>
          {showFavourites
            ? '← Explore Art'
            : `♡ Favourites (${favourites.length})`}
        </Text>
      </TouchableOpacity>

      {showFavourites ? (
        favouritesError ? (
          <View>
            <Text style={styles.error}>
              {favouritesError}
            </Text>

            <TouchableOpacity
              style={styles.button}
              onPress={loadFavourites}
              accessibilityRole="button"
            >
              <Text style={styles.buttonText}>
                Try Again
              </Text>
            </TouchableOpacity>
          </View>
        ) : !favouritesReady ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator
              size="large"
              color={accentColor}
            />

            <Text style={styles.message}>
              Loading favourites...
            </Text>
          </View>
        ) : (
          <FlatList
            data={favourites}
            keyExtractor={(item) =>
              item.id.toString()
            }
            numColumns={2}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <Text style={styles.message}>
                No favourites yet. Open an artwork
                to save it.
              </Text>
            }
            renderItem={renderArtwork}
          />
        )
      ) : (
        <>
          <TextInput
            style={styles.searchInput}
            placeholder="Search artworks..."
            placeholderTextColor={
              highContrast
                ? '#ffffff'
                : '#666666'
            }
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
            accessibilityLabel="Search museum artworks"
          />

          <View style={styles.searchRow}>
            <TouchableOpacity
              style={styles.button}
              onPress={handleSearch}
              accessibilityRole="button"
              accessibilityLabel="Search artworks"
            >
              <Text style={styles.buttonText}>
                Search
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.clearButton}
              onPress={clearSearch}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <Text style={styles.clearButtonText}>
                Clear
              </Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator
                size="large"
                color={accentColor}
              />

              <Text style={styles.message}>
                Loading artworks...
              </Text>
            </View>
          ) : error ? (
            <View>
              <Text style={styles.error}>
                {error}
              </Text>

              <TouchableOpacity
                style={styles.button}
                onPress={() =>
                  loadArtworks(lastQuery)
                }
                accessibilityRole="button"
              >
                <Text style={styles.buttonText}>
                  Try Again
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text style={styles.resultsText}>
                {lastQuery
                  ? `Results for "${lastQuery}"`
                  : 'Explore artworks'}
                {' - '}
                {artworks.length} artworks
              </Text>

              <FlatList
                data={artworks}
                keyExtractor={(item) =>
                  item.id.toString()
                }
                numColumns={2}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                  <Text style={styles.message}>
                    No artworks found. Try another
                    search.
                  </Text>
                }
                renderItem={renderArtwork}
                ListFooterComponent={
                  artworks.length > 0 ? (
                    <View style={styles.footer}>
                      {moreError ? (
                        <Text style={styles.error}>
                          {moreError}
                        </Text>
                      ) : null}

                      {loadingMore ? (
                        <>
                          <ActivityIndicator
                            size="large"
                            color={accentColor}
                          />

                          <Text style={styles.message}>
                            Loading more artworks...
                          </Text>
                        </>
                      ) : hasMore ? (
                        <TouchableOpacity
                          style={styles.button}
                          onPress={loadMoreArtworks}
                          accessibilityRole="button"
                          accessibilityLabel="Load more artworks"
                        >
                          <Text
                            style={styles.buttonText}
                          >
                            {moreError
                              ? 'Try Again'
                              : 'Load More'}
                          </Text>
                        </TouchableOpacity>
                      ) : (
                        <Text style={styles.message}>
                          No more artworks.
                        </Text>
                      )}
                    </View>
                  ) : undefined
                }
              />
            </>
          )}
        </>
      )}

      <Modal
        visible={selectedArtwork !== null}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() =>
          setSelectedArtwork(null)
        }
      >
        <View style={styles.detailsContainer}>
          <View style={styles.detailsHeader}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() =>
                setSelectedArtwork(null)
              }
              accessibilityRole="button"
              accessibilityLabel="Go back to artworks"
            >
              <Text style={styles.buttonText}>
                {'← Back'}
              </Text>
            </TouchableOpacity>

            <Text style={styles.detailsHeading}>
              Artwork Details
            </Text>
          </View>

          {selectedArtwork && (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={
                styles.detailsContent
              }
            >
              <ArtworkImage
                artwork={selectedArtwork}
                details={true}
              />

              <Text style={styles.detailsTitle}>
                {selectedArtwork.title ||
                  'Untitled artwork'}
              </Text>

              <Text style={styles.detailsLabel}>
                Artist
              </Text>

              <Text style={styles.detailsText}>
                {selectedArtwork.creators
                  ?.map(
                    (creator) => creator.description
                  )
                  .join(', ') || 'Unknown artist'}
              </Text>

              <Text style={styles.detailsLabel}>
                Creation Date
              </Text>

              <Text style={styles.detailsText}>
                {selectedArtwork.creation_date ||
                  'Date unavailable'}
              </Text>

              <Text style={styles.detailsLabel}>
                Description
              </Text>

              <Text style={styles.detailsText}>
                {selectedArtwork.description
                  ?.replace(/<[^>]*>/g, '')
                  .trim() ||
                  'No description available.'}
              </Text>

              <TouchableOpacity
                style={[
                  styles.favouriteButton,
                  (!favouritesReady ||
                    savingFavourite) &&
                    styles.disabledButton,
                ]}
                disabled={
                  !favouritesReady ||
                  savingFavourite
                }
                onPress={() =>
                  toggleFavourite(selectedArtwork)
                }
                accessibilityRole="button"
                accessibilityLabel={
                  favourites.some(
                    (item) =>
                      item.id === selectedArtwork.id
                  )
                    ? 'Remove from favourites'
                    : 'Save to favourites'
                }
              >
                <Text style={styles.buttonText}>
                  {savingFavourite
                    ? 'Please wait...'
                    : favourites.some(
                        (item) =>
                          item.id === selectedArtwork.id
                      )
                    ? '♥ Remove from Favourites'
                    : '♡ Save to Favourites'}
                </Text>
              </TouchableOpacity>

              {selectedArtwork.localImagePath ? (
                <Text style={styles.message}>
                  Saved for offline viewing
                </Text>
              ) : null}

              <Text style={styles.sourceText}>
                Source: Cleveland Museum of Art
              </Text>
            </ScrollView>
          )}
        </View>
      </Modal>
    </View>
  );
}

// Accessibility and visual styles
function createStyles(
  largeText: boolean,
  highContrast: boolean
) {
  const backgroundColor = highContrast
    ? '#000000'
    : '#f5f5f5';

  const textColor = highContrast
    ? '#ffffff'
    : '#222222';

  const secondaryTextColor = highContrast
    ? '#ffffff'
    : '#555555';

  const cardColor = highContrast
    ? '#222222'
    : '#ffffff';

  const buttonColor = highContrast
    ? '#ffff00'
    : '#4169E1';

  const buttonTextColor = highContrast
    ? '#000000'
    : '#ffffff';

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor,
      padding: 16,
    },

    title: {
      fontSize: largeText ? 36 : 30,
      fontWeight: 'bold',
      color: textColor,
      marginBottom: 8,
    },

    subtitle: {
      fontSize: largeText ? 20 : 16,
      color: secondaryTextColor,
      marginBottom: 20,
    },

    searchInput: {
      backgroundColor: cardColor,
      borderWidth: highContrast ? 2 : 1,
      borderColor: highContrast
        ? '#ffffff'
        : '#777777',
      borderRadius: 10,
      padding: 14,
      fontSize: largeText ? 22 : 18,
      color: textColor,
      minHeight: 50,
    },

    searchRow: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 10,
      marginBottom: 15,
    },

    button: {
      flexGrow: 1,
      backgroundColor: buttonColor,
      padding: 15,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 50,
    },

    buttonText: {
      color: buttonTextColor,
      fontSize: largeText ? 20 : 16,
      fontWeight: 'bold',
      textAlign: 'center',
    },

    disabledButton: {
      opacity: 0.5,
    },

    clearButton: {
      backgroundColor: highContrast
        ? '#333333'
        : '#e5e5e5',
      borderWidth: highContrast ? 1 : 0,
      borderColor: '#ffffff',
      padding: 15,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 50,
    },

    clearButtonText: {
      fontSize: largeText ? 20 : 16,
      fontWeight: 'bold',
      color: textColor,
    },

    resultsText: {
      fontSize: largeText ? 20 : 16,
      fontWeight: 'bold',
      color: textColor,
      marginBottom: 10,
    },

    card: {
      flex: 1,
      maxWidth: '50%',
      margin: 6,
      padding: 8,
      backgroundColor: cardColor,
      borderRadius: 12,
      borderWidth: highContrast ? 1 : 0,
      borderColor: '#ffffff',
    },

    image: {
      width: '100%',
      height: 150,
      borderRadius: 8,
      backgroundColor: highContrast
        ? '#444444'
        : '#dddddd',
      resizeMode: 'cover',
    },

    imagePlaceholder: {
      justifyContent: 'center',
      alignItems: 'center',
      padding: 10,
    },

    artTitle: {
      fontSize: largeText ? 20 : 16,
      fontWeight: 'bold',
      color: textColor,
      marginTop: 8,
    },

    artist: {
      fontSize: largeText ? 18 : 14,
      color: secondaryTextColor,
      marginTop: 4,
    },

    error: {
      fontSize: largeText ? 20 : 16,
      color: highContrast
        ? '#ffff00'
        : '#b91c1c',
      marginBottom: 15,
    },

    loadingContainer: {
      paddingTop: 30,
      alignItems: 'center',
    },

    message: {
      fontSize: largeText ? 20 : 16,
      color: secondaryTextColor,
      textAlign: 'center',
      marginTop: 15,
    },

    footer: {
      paddingVertical: 20,
      paddingHorizontal: 6,
    },

    detailsContainer: {
      flex: 1,
      backgroundColor,
      paddingTop: 65,
      paddingHorizontal: 16,
    },

    detailsHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 15,
      marginBottom: 20,
    },

    backButton: {
      backgroundColor: buttonColor,
      padding: 12,
      minHeight: 50,
      justifyContent: 'center',
      borderRadius: 10,
    },

    detailsHeading: {
      flex: 1,
      fontSize: largeText ? 26 : 22,
      fontWeight: 'bold',
      color: textColor,
    },

    detailsContent: {
      paddingBottom: 40,
    },

    detailsImage: {
      width: '100%',
      height: 320,
      backgroundColor: highContrast
        ? '#444444'
        : '#e5e5e5',
      borderRadius: 12,
    },

    detailsTitle: {
      fontSize: largeText ? 32 : 26,
      fontWeight: 'bold',
      color: textColor,
      marginTop: 20,
      marginBottom: 10,
    },

    detailsLabel: {
      fontSize: largeText ? 22 : 18,
      fontWeight: 'bold',
      color: textColor,
      marginTop: 18,
      marginBottom: 6,
    },

    detailsText: {
      fontSize: largeText ? 20 : 16,
      color: secondaryTextColor,
      lineHeight: largeText ? 30 : 24,
    },

    favouriteButton: {
      backgroundColor: buttonColor,
      padding: 15,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
      marginTop: 10,
      minHeight: 50,
    },

    sourceText: {
      fontSize: largeText ? 18 : 14,
      color: secondaryTextColor,
      marginTop: 25,
      fontStyle: 'italic',
    },
  });
}