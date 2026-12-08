import React, { useEffect, useState } from 'react';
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

  const [selectedArtwork, setSelectedArtwork] =
    useState<Artwork | null>(null);

  const [favourites, setFavourites] =
    useState<Artwork[]>([]);

  const [showFavourites, setShowFavourites] =
    useState(false);

  const [favouritesReady, setFavouritesReady] =
    useState(false);

  const [savingFavourite, setSavingFavourite] =
    useState(false);

  // Convert an artwork to a database record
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

  // Load saved favourites from SQLite
  useEffect(() => {
    async function loadFavourites() {
      try {
        const saved = await AsyncStorage.getItem(
          FAVOURITES_KEY
        );

        // Migrate previously saved favourites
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

        const rows = await getFavourites();

        setFavourites(
          rows.map(
            (row) =>
              JSON.parse(row.artworkJson) as Artwork
          )
        );

        setFavouritesReady(true);
      } catch {
        Alert.alert(
          'Error',
          'Unable to load favourites. Restart the app to try again.'
        );
      }
    }

    loadFavourites();
  }, []);

  // Save or remove a favourite using SQLite
  async function toggleFavourite(artwork: Artwork) {
    if (!favouritesReady || savingFavourite) return;

    setSavingFavourite(true);

    const exists = favourites.some(
      (item) => item.id === artwork.id
    );

    try {
      if (exists) {
        await removeFavourite(artwork.id);

        setFavourites((previous) =>
          previous.filter(
            (item) => item.id !== artwork.id
          )
        );
      } else {
        await saveFavourite(toRecord(artwork));

        setFavourites((previous) => [
          ...previous,
          artwork,
        ]);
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

  // Load artworks from the museum API
  async function loadArtworks(
    searchText: string = ''
  ) {
    setLoading(true);
    setError('');
    setMoreError('');
    setLastQuery(searchText);
    setOffset(0);
    setHasMore(true);

    try {
      const data = await searchArtworks(
        searchText,
        0,
        PAGE_SIZE
      );

      setArtworks(data);
      setOffset(data.length);
      setHasMore(data.length === PAGE_SIZE);
    } catch {
      setError(
        'Unable to load artworks. Check your internet connection.'
      );
    } finally {
      setLoading(false);
    }
  }

  // Load more artworks
  async function loadMoreArtworks() {
    if (loading || loadingMore || !hasMore) return;

    setLoadingMore(true);
    setMoreError('');

    try {
      const data = await searchArtworks(
        lastQuery,
        offset,
        PAGE_SIZE
      );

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
      setMoreError(
        'Unable to load more artworks. Please try again.'
      );
    } finally {
      setLoadingMore(false);
    }
  }

  useEffect(() => {
    loadArtworks();
  }, []);

  // Search artworks
  function handleSearch() {
    if (loading || loadingMore) return;

    Keyboard.dismiss();
    loadArtworks(query.trim());
  }

  // Clear the search
  function clearSearch() {
    if (loading || loadingMore) return;

    setQuery('');
    Keyboard.dismiss();
    loadArtworks();
  }

  // Display an artwork card
  function renderArtwork({
    item,
  }: {
    item: Artwork;
  }) {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => setSelectedArtwork(item)}
        accessibilityRole="button"
        accessibilityLabel={`View details of ${item.title}`}
      >
        {item.images?.web?.url ? (
          <Image
            source={{
              uri: item.images.web.url,
            }}
            style={styles.image}
            accessibilityLabel={item.title}
          />
        ) : (
          <View style={styles.image}>
            <Text style={styles.message}>
              Image unavailable
            </Text>
          </View>
        )}

        <Text style={styles.artTitle}>
          {item.title}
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
          setShowFavourites(!showFavourites);
        }}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>
          {showFavourites
            ? '← Explore Art'
            : `♡ Favourites (${favourites.length})`}
        </Text>
      </TouchableOpacity>

      {showFavourites ? (
        <FlatList
          data={favourites}
          keyExtractor={(item) =>
            item.id.toString()
          }
          numColumns={2}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.message}>
              {favouritesReady
                ? 'No favourites yet. Open an artwork to save it.'
                : 'Favourites unavailable or loading.'}
            </Text>
          }
          renderItem={renderArtwork}
        />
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
              style={[
                styles.button,
                (loading || loadingMore) &&
                  styles.disabledButton,
              ]}
              onPress={handleSearch}
              disabled={loading || loadingMore}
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
              disabled={loading || loadingMore}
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
                        <ActivityIndicator
                          size="large"
                          color={accentColor}
                        />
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
                            Load More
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
              {selectedArtwork.images?.web?.url ? (
                <Image
                  source={{
                    uri: selectedArtwork.images.web.url,
                  }}
                  style={styles.detailsImage}
                  resizeMode="contain"
                  accessible={true}
                  accessibilityLabel={
                    selectedArtwork.title
                  }
                />
              ) : (
                <View style={styles.detailsImage}>
                  <Text style={styles.message}>
                    Image unavailable
                  </Text>
                </View>
              )}

              <Text style={styles.detailsTitle}>
                {selectedArtwork.title}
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
              >
                <Text style={styles.buttonText}>
                  {savingFavourite
                    ? 'Saving...'
                    : favourites.some(
                        (item) =>
                          item.id === selectedArtwork.id
                      )
                    ? '♥ Remove from Favourites'
                    : '♡ Save to Favourites'}
                </Text>
              </TouchableOpacity>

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

// Accessibility styles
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