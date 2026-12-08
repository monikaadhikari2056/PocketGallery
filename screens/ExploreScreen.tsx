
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
import { Artwork, searchArtworks } from '../services/artApi';

const PAGE_SIZE = 20;
const FAVOURITES_KEY = 'PocketGalleryFavourites';

export default function ExploreScreen() {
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

  // Load saved favourites
  useEffect(() => {
    async function loadFavourites() {
      try {
        const saved = await AsyncStorage.getItem(
          FAVOURITES_KEY
        );

        if (saved) {
          setFavourites(JSON.parse(saved));
        }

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

  // Save or remove a favourite artwork
  async function toggleFavourite(artwork: Artwork) {
    if (!favouritesReady || savingFavourite) return;

    setSavingFavourite(true);

    const exists = favourites.some(
      (item) => item.id === artwork.id
    );

    const updated = exists
      ? favourites.filter(
          (item) => item.id !== artwork.id
        )
      : [...favourites, artwork];

    try {
      await AsyncStorage.setItem(
        FAVOURITES_KEY,
        JSON.stringify(updated)
      );

      setFavourites(updated);
    } catch {
      Alert.alert(
        'Error',
        'Unable to save favourites. Please try again.'
      );
    } finally {
      setSavingFavourite(false);
    }
  }

  // Load artworks from the museum API
  async function loadArtworks(searchText: string = '') {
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

      setOffset((previous) => previous + data.length);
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
        onPress={() =>
          setShowFavourites(!showFavourites)
        }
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
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() =>
                setSelectedArtwork(item)
              }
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
                  <Text>Image unavailable</Text>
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
          )}
        />
      ) : (
        <>
          <TextInput
            style={styles.searchInput}
            placeholder="Search artworks..."
            placeholderTextColor="#666666"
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
                color="#4169E1"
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
                    No artworks found. Try another search.
                  </Text>
                }
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.card}
                    onPress={() =>
                      setSelectedArtwork(item)
                    }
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
                        <Text>Image unavailable</Text>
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
                )}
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
                          color="#4169E1"
                        />
                      ) : hasMore ? (
                        <TouchableOpacity
                          style={styles.button}
                          onPress={loadMoreArtworks}
                          accessibilityRole="button"
                          accessibilityLabel="Load more artworks"
                        >
                          <Text style={styles.buttonText}>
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
                  !favouritesReady || savingFavourite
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },

  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#222222',
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 16,
    color: '#555555',
    marginBottom: 20,
  },

  searchInput: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#777777',
    borderRadius: 10,
    padding: 14,
    fontSize: 18,
    color: '#222222',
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
    backgroundColor: '#4169E1',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },

  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  disabledButton: {
    opacity: 0.5,
  },

  clearButton: {
    backgroundColor: '#e5e5e5',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },

  clearButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222222',
  },

  resultsText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 10,
  },

  card: {
    flex: 1,
    maxWidth: '50%',
    margin: 6,
    padding: 8,
    backgroundColor: '#ffffff',
    borderRadius: 12,
  },

  image: {
    width: '100%',
    height: 150,
    borderRadius: 8,
    backgroundColor: '#dddddd',
    resizeMode: 'cover',
  },

  artTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222222',
    marginTop: 8,
  },

  artist: {
    fontSize: 14,
    color: '#555555',
    marginTop: 4,
  },

  error: {
    fontSize: 16,
    color: '#b91c1c',
    marginBottom: 15,
  },

  loadingContainer: {
    paddingTop: 30,
    alignItems: 'center',
  },

  message: {
    fontSize: 16,
    color: '#555555',
    textAlign: 'center',
    marginTop: 15,
  },

  footer: {
    paddingVertical: 20,
    paddingHorizontal: 6,
  },

  detailsContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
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
    backgroundColor: '#4169E1',
    padding: 12,
    borderRadius: 10,
  },

  detailsHeading: {
    flex: 1,
    fontSize: 22,
    fontWeight: 'bold',
    color: '#222222',
  },

  detailsContent: {
    paddingBottom: 40,
  },

  detailsImage: {
    width: '100%',
    height: 320,
    backgroundColor: '#e5e5e5',
    borderRadius: 12,
  },

  detailsTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#222222',
    marginTop: 20,
    marginBottom: 10,
  },

  detailsLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginTop: 18,
    marginBottom: 6,
  },

  detailsText: {
    fontSize: 16,
    color: '#555555',
    lineHeight: 24,
  },

  favouriteButton: {
    backgroundColor: '#4169E1',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
    marginTop: 10,
    minHeight: 50,
  },

  sourceText: {
    fontSize: 14,
    color: '#666666',
    marginTop: 25,
    fontStyle: 'italic',
  },
});
