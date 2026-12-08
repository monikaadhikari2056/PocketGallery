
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
} from 'react-native';

import { Artwork, searchArtworks } from '../services/artApi';

export default function ExploreScreen() {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [lastQuery, setLastQuery] = useState('');

  async function loadArtworks(searchText: string = '') {
    setLoading(true);
    setError('');
    setLastQuery(searchText);

    try {
      const data = await searchArtworks(searchText);
      setArtworks(data);
    } catch {
      setError(
        'Unable to load artworks. Check your internet connection.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadArtworks();
  }, []);

  function handleSearch() {
    if (loading) return;

    Keyboard.dismiss();
    loadArtworks(query.trim());
  }

  function clearSearch() {
    if (loading) return;

    setQuery('');
    Keyboard.dismiss();
    loadArtworks();
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pocket Gallery</Text>

      <Text style={styles.subtitle}>
        Explore the Cleveland Museum of Art
      </Text>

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
            loading && styles.disabledButton,
          ]}
          onPress={handleSearch}
          disabled={loading}
          accessibilityRole="button"
          accessibilityLabel="Search artworks"
        >
          <Text style={styles.buttonText}>Search</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.clearButton}
          onPress={clearSearch}
          disabled={loading}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
        >
          <Text style={styles.clearButtonText}>Clear</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4169E1" />

          <Text style={styles.message}>
            Loading artworks...
          </Text>
        </View>
      ) : error ? (
        <View>
          <Text style={styles.error}>{error}</Text>

          <TouchableOpacity
            style={styles.button}
            onPress={() => loadArtworks(lastQuery)}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <Text style={styles.resultsText}>
            {lastQuery
              ? `Results for "${lastQuery}"`
              : 'Explore artworks'}
          </Text>

          <FlatList
            data={artworks}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text style={styles.message}>
                No artworks found. Try another search.
              </Text>
            }
            renderItem={({ item }) => (
              <View style={styles.card}>
                {item.images?.web?.url ? (
                  <Image
                    source={{ uri: item.images.web.url }}
                    style={styles.image}
                    accessible={true}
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
              </View>
            )}
          />
        </>
      )}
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
});
