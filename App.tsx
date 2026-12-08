
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  FlatList,
  Alert,
  Modal,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export default function App() {
  const [images, setImages] = useState<string[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const pickImages = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        allowsEditing: false,
        quality: 1,
      });

      if (!result.canceled) {
        const newImages = result.assets.map(
          (asset) => asset.uri
        );

        setImages((previousImages) => [
          ...previousImages,
          ...newImages,
        ]);
      }
    } catch {
      Alert.alert('Error', 'Unable to select photos.');
    }
  };

  const deletePhoto = () => {
    if (selectedImage === null) return;

    Alert.alert(
      'Delete Photo',
      'Do you want to remove this photo from your gallery?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setImages((previousImages) => {
              const index = previousImages.indexOf(selectedImage);

              return previousImages.filter(
                (_, i) => i !== index
              );
            });

            setSelectedImage(null);
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <Text style={styles.title}>
        PocketGallery
      </Text>

      <Text style={styles.subtitle}>
        Your photos, your memories
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={pickImages}
      >
        <Text style={styles.buttonText}>
          + Add Photos
        </Text>
      </TouchableOpacity>

      <Text style={styles.galleryTitle}>
        My Gallery ({images.length} photos)
      </Text>

      <FlatList
        data={images}
        numColumns={2}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.imageContainer}
            onPress={() => setSelectedImage(item)}
          >
            <Image
              source={{ uri: item }}
              style={styles.image}
            />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No photos yet. Add your first photo!
          </Text>
        }
        showsVerticalScrollIndicator={false}
      />

      <Modal
        visible={selectedImage !== null}
        animationType="fade"
        presentationStyle="fullScreen"
        onRequestClose={() => setSelectedImage(null)}
      >
        <View style={styles.modalContainer}>
          <StatusBar style="light" />

          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setSelectedImage(null)}
            accessibilityLabel="Close photo"
          >
            <Text style={styles.closeButtonText}>
              ✕ Close
            </Text>
          </TouchableOpacity>

          {selectedImage && (
            <Image
              source={{ uri: selectedImage }}
              style={styles.fullImage}
              resizeMode="contain"
            />
          )}

          <TouchableOpacity
            style={styles.deleteButton}
            onPress={deletePhoto}
            accessibilityLabel="Delete photo"
          >
            <Text style={styles.deleteButtonText}>
              Delete Photo
            </Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 80,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333333',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    marginTop: 10,
  },
  button: {
    backgroundColor: '#4169E1',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 25,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  galleryTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 25,
    marginBottom: 15,
    color: '#333333',
  },
  imageContainer: {
    width: '50%',
    padding: 5,
  },
  image: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
  },
  emptyText: {
    textAlign: 'center',
    color: '#777777',
    marginTop: 30,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 65,
    right: 20,
    backgroundColor: '#333333',
    padding: 12,
    borderRadius: 10,
    zIndex: 1,
  },
  closeButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  fullImage: {
    width: '100%',
    height: '70%',
  },
  deleteButton: {
    position: 'absolute',
    bottom: 50,
    backgroundColor: '#DC2626',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 12,
  },
  deleteButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
