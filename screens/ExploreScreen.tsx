
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';

import { Artwork, searchArtworks } from '../services/artApi';

export default function ExploreScreen() {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadArtworks() {
    setLoading(true);
    setError('');

    try {
      const data = await searchArtworks();
      setArtworks(data);
    } catch {
      setError('Unable to load artworks. Check your internet connection.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadArtworks();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pocket Gallery</Text>

      <Text style={styles.subtitle}>
        Explore the Cleveland Museum of Art
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color="#4169E1" />
      ) : error ? (
        <View>
          <Text style={styles.error}>{error}</Text>

          <TouchableOpacity
            style={styles.button}
            onPress={loadArtworks}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={artworks}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          ListEmptyComponent={
            <Text>No artworks found.</Text>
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

  card: {
    flex: 1,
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

  button: {
    backgroundColor: '#4169E1',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },

  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
