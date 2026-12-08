
import { StatusBar } from 'expo-status-bar';
import { useState, useEffect } from 'react';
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
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

const STORAGE_KEY = 'PocketGalleryPhotos';

const PHOTO_FOLDER =
  FileSystem.documentDirectory + 'PocketGallery/';

export default function App() {
  const [images, setImages] = useState<string[]>([]);
  const [selectedImage, setSelectedImage] =
    useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  // Load saved photos when the app opens
  useEffect(() => {
    loadPhotos();
  }, []);

  const loadPhotos = async () => {
    try {
      await FileSystem.makeDirectoryAsync(
        PHOTO_FOLDER,
        { intermediates: true }
      );

      const savedPhotos =
        await AsyncStorage.getItem(STORAGE_KEY);

      if (savedPhotos !== null) {
        setImages(JSON.parse(savedPhotos));
      }

      setLoading(false);
    } catch (error) {
      console.log(error);
      Alert.alert(
        'Error',
        'Unable to load saved photos. Reload the app.'
      );
    }
  };

  // Save gallery information
  const savePhotos = async (photos: string[]) => {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(photos)
    );

    setImages(photos);
  };

  // Copy photos into permanent storage
  const copyPhotos = async (
    assets: ImagePicker.ImagePickerAsset[]
  ) => {
    const newImages: string[] = [];

    for (const asset of assets) {
      const extension =
        asset.uri.split('?')[0]
          .match(/\.([a-zA-Z0-9]+)$/)?.[1] || 'jpg';

      const fileName =
        Date.now().toString() +
        '_' +
        Math.random().toString(36).slice(2) +
        '.' + extension;

      const newPath = PHOTO_FOLDER + fileName;

      await FileSystem.copyAsync({
        from: asset.uri,
        to: newPath,
      });

      newImages.push(fileName);
    }

    await savePhotos([
      ...images,
      ...newImages,
    ]);
  };

  // Select photos from the phone gallery
  const pickImages = async () => {
    if (loading || busy) return;

    setBusy(true);

    try {
      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsMultipleSelection: true,
          allowsEditing: false,
          quality: 1,
        });

      if (!result.canceled) {
        await copyPhotos(result.assets);
      }
    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'Unable to save photos.');
    } finally {
      setBusy(false);
    }
  };

  // Take a photo using the phone camera
  const takePhoto = async () => {
    if (loading || busy) return;

    setBusy(true);

    try {
      const permission =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission Required',
          'Please allow camera access to take photos.'
        );
        return;
      }

      const result =
        await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          allowsEditing: false,
          quality: 1,
        });

      if (!result.canceled) {
        await copyPhotos(result.assets);
      }
    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'Unable to take a photo.');
    } finally {
      setBusy(false);
    }
  };

  // Share a selected photo
  const sharePhoto = async () => {
    if (selectedImage === null || busy) return;

    setBusy(true);

    try {
      const available =
        await Sharing.isAvailableAsync();

      if (!available) {
        Alert.alert(
          'Sharing Unavailable',
          'Sharing is not supported on this device.'
        );
        return;
      }

      await Sharing.shareAsync(
        PHOTO_FOLDER + selectedImage,
        {
          dialogTitle: 'Share Photo',
        }
      );
    } catch (error) {
      console.log(error);
      Alert.alert(
        'Error',
        'Unable to share this photo.'
      );
    } finally {
      setBusy(false);
    }
  };

  // Delete a photo from PocketGallery
  const deletePhoto = () => {
    if (selectedImage === null || busy) return;

    const photoToDelete = selectedImage;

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
          onPress: async () => {
            setBusy(true);

            try {
              const updatedImages = images.filter(
                (image) => image !== photoToDelete
              );

              await savePhotos(updatedImages);

              setSelectedImage(null);

              await FileSystem.deleteAsync(
                PHOTO_FOLDER + photoToDelete,
                { idempotent: true }
              );
            } catch (error) {
              console.log(error);
              Alert.alert(
                'Error',
                'Unable to complete photo deletion.'
              );
            } finally {
              setBusy(false);
            }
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
        style={[
          styles.button,
          (loading || busy) && { opacity: 0.5 },
        ]}
        onPress={pickImages}
        disabled={loading || busy}
      >
        <Text style={styles.buttonText}>
          + Add Photos
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.cameraButton,
          (loading || busy) && { opacity: 0.5 },
        ]}
        onPress={takePhoto}
        disabled={loading || busy}
      >
        <Text style={styles.buttonText}>
          Take Photo
        </Text>
      </TouchableOpacity>

      <Text style={styles.galleryTitle}>
        My Gallery ({images.length} photos)
      </Text>

      <FlatList
        data={images}
        numColumns={2}
        keyExtractor={(item) => item}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.imageContainer}
            onPress={() => setSelectedImage(item)}
          >
            <Image
              source={{ uri: PHOTO_FOLDER + item }}
              style={styles.image}
            />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {loading
              ? 'Loading photos...'
              : 'No photos yet. Add your first photo!'}
          </Text>
        }
        showsVerticalScrollIndicator={false}
      />

      <Modal
        visible={selectedImage !== null}
        animationType="fade"
        presentationStyle="fullScreen"
        onRequestClose={() => {
          if (!busy) setSelectedImage(null);
        }}
      >
        <View style={styles.modalContainer}>
          <StatusBar style="light" />

          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setSelectedImage(null)}
            disabled={busy}
            accessibilityLabel="Close photo"
          >
            <Text style={styles.closeButtonText}>
              Γ£ò Close
            </Text>
          </TouchableOpacity>

          {selectedImage && (
            <Image
              source={{
                uri: PHOTO_FOLDER + selectedImage,
              }}
              style={styles.fullImage}
              resizeMode="contain"
            />
          )}

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[
                styles.shareButton,
                busy && { opacity: 0.5 },
              ]}
              onPress={sharePhoto}
              disabled={busy}
              accessibilityLabel="Share photo"
            >
              <Text style={styles.actionButtonText}>
                Share Photo
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.deleteButton,
                busy && { opacity: 0.5 },
              ]}
              onPress={deletePhoto}
              disabled={busy}
              accessibilityLabel="Delete photo"
            >
              <Text style={styles.actionButtonText}>
                Delete Photo
              </Text>
            </TouchableOpacity>
          </View>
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

  cameraButton: {
    backgroundColor: '#16834A',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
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
    alignItems: 'center',
    paddingTop: 120,
    paddingBottom: 50,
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
    flex: 1,
  },

  actionButtons: {
    width: '80%',
    marginTop: 20,
    gap: 12,
  },

  shareButton: {
    backgroundColor: '#4169E1',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },

  deleteButton: {
    backgroundColor: '#DC2626',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },

  actionButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
