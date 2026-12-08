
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

type PersonalGalleryProps = {
  largeText?: boolean;
  highContrast?: boolean;
};

export default function PersonalGallery({
  largeText = false,
  highContrast = false,
}: PersonalGalleryProps) {
  const styles = createStyles(largeText, highContrast);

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
      <StatusBar
        style={highContrast ? 'light' : 'dark'}
      />

      <Text style={styles.title}>
        PocketGallery
      </Text>

      <Text style={styles.subtitle}>
        Your photos, your memories
      </Text>

      <TouchableOpacity
        style={[
          styles.button,
          (loading || busy) && styles.disabledButton,
        ]}
        onPress={pickImages}
        disabled={loading || busy}
        accessibilityRole="button"
        accessibilityLabel="Add photos from phone gallery"
      >
        <Text style={styles.buttonText}>
          + Add Photos
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.cameraButton,
          (loading || busy) && styles.disabledButton,
        ]}
        onPress={takePhoto}
        disabled={loading || busy}
        accessibilityRole="button"
        accessibilityLabel="Take a photo using camera"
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
        renderItem={({ item, index }) => (
          <TouchableOpacity
            style={styles.imageContainer}
            onPress={() => setSelectedImage(item)}
            disabled={busy}
            accessibilityRole="button"
            accessibilityLabel={`Open photo ${index + 1}`}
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
            accessibilityRole="button"
            accessibilityLabel="Close photo"
          >
            <Text style={styles.closeButtonText}>
              Close
            </Text>
          </TouchableOpacity>

          {selectedImage && (
            <Image
              source={{
                uri: PHOTO_FOLDER + selectedImage,
              }}
              style={styles.fullImage}
              resizeMode="contain"
              accessible={true}
              accessibilityLabel="Selected gallery photo"
            />
          )}

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[
                styles.shareButton,
                busy && styles.disabledButton,
              ]}
              onPress={sharePhoto}
              disabled={busy}
              accessibilityRole="button"
              accessibilityLabel="Share photo"
            >
              <Text style={styles.actionButtonText}>
                Share Photo
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.deleteButton,
                busy && styles.disabledButton,
              ]}
              onPress={deletePhoto}
              disabled={busy}
              accessibilityRole="button"
              accessibilityLabel="Delete photo"
            >
              <Text style={styles.deleteButtonText}>
                Delete Photo
              </Text>
            </TouchableOpacity>
          </View>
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
    : '#333333';

  const secondaryTextColor = highContrast
    ? '#ffffff'
    : '#666666';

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
      paddingTop: 16,
      paddingHorizontal: 20,
    },

    title: {
      fontSize: largeText ? 38 : 32,
      fontWeight: 'bold',
      color: textColor,
      textAlign: 'center',
    },

    subtitle: {
      fontSize: largeText ? 20 : 16,
      color: secondaryTextColor,
      textAlign: 'center',
      marginTop: 10,
    },

    button: {
      backgroundColor: buttonColor,
      padding: 15,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 50,
      marginTop: 25,
    },

    cameraButton: {
      backgroundColor: highContrast
        ? '#ffff00'
        : '#16834A',
      padding: 15,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 50,
      marginTop: 12,
    },

    buttonText: {
      color: buttonTextColor,
      fontSize: largeText ? 22 : 18,
      fontWeight: 'bold',
      textAlign: 'center',
    },

    disabledButton: {
      opacity: 0.5,
    },

    galleryTitle: {
      fontSize: largeText ? 26 : 20,
      fontWeight: 'bold',
      marginTop: 25,
      marginBottom: 15,
      color: textColor,
    },

    imageContainer: {
      width: '50%',
      padding: 5,
    },

    image: {
      width: '100%',
      aspectRatio: 1,
      borderRadius: 12,
      borderWidth: highContrast ? 2 : 0,
      borderColor: '#ffffff',
    },

    emptyText: {
      fontSize: largeText ? 20 : 16,
      textAlign: 'center',
      color: secondaryTextColor,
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
      backgroundColor: highContrast
        ? '#ffff00'
        : '#333333',
      padding: 12,
      minHeight: 48,
      justifyContent: 'center',
      borderRadius: 10,
      zIndex: 1,
    },

    closeButtonText: {
      color: buttonTextColor,
      fontSize: largeText ? 20 : 16,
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
      backgroundColor: buttonColor,
      paddingVertical: 15,
      minHeight: 50,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },

    deleteButton: {
      backgroundColor: highContrast
        ? '#000000'
        : '#DC2626',
      borderWidth: highContrast ? 2 : 0,
      borderColor: '#ffff00',
      paddingVertical: 15,
      minHeight: 50,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },

    actionButtonText: {
      color: buttonTextColor,
      fontSize: largeText ? 20 : 16,
      fontWeight: 'bold',
      textAlign: 'center',
    },

    deleteButtonText: {
      color: highContrast
        ? '#ffff00'
        : '#ffffff',
      fontSize: largeText ? 20 : 16,
      fontWeight: 'bold',
      textAlign: 'center',
    },
  });
}
