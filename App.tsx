
import { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Switch,
  ScrollView,
  Alert,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import ExploreScreen from './screens/ExploreScreen';
import PersonalGallery from './PersonalGallery';

const SETTINGS_KEY = 'PocketGallerySettings';

export default function App() {
  const [activeScreen, setActiveScreen] =
    useState<'explore' | 'gallery' | 'settings'>(
      'explore'
    );

  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [settingsReady, setSettingsReady] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  // Load saved accessibility settings
  useEffect(() => {
    async function loadSettings() {
      try {
        const saved = await AsyncStorage.getItem(
          SETTINGS_KEY
        );

        if (saved) {
          const settings = JSON.parse(saved);

          setLargeText(settings.largeText === true);
          setHighContrast(settings.highContrast === true);
        }

        setSettingsReady(true);
      } catch {
        Alert.alert(
          'Error',
          'Unable to load settings. Please restart the app.'
        );
      }
    }

    loadSettings();
  }, []);

  // Save accessibility settings
  async function saveSettings(
    newLargeText: boolean,
    newHighContrast: boolean
  ) {
    if (!settingsReady || savingSettings) return;

    setSavingSettings(true);

    try {
      await AsyncStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify({
          largeText: newLargeText,
          highContrast: newHighContrast,
        })
      );

      setLargeText(newLargeText);
      setHighContrast(newHighContrast);
    } catch {
      Alert.alert(
        'Error',
        'Unable to save settings.'
      );
    } finally {
      setSavingSettings(false);
    }
  }

  const backgroundColor = highContrast
    ? '#000000'
    : '#f5f5f5';

  const textColor = highContrast
    ? '#ffffff'
    : '#222222';

  const cardColor = highContrast
    ? '#222222'
    : '#ffffff';

  const activeColor = highContrast
    ? '#ffff00'
    : '#4169E1';

  const activeTextColor = highContrast
    ? '#000000'
    : '#ffffff';

  return (
    <View
      style={[
        styles.container,
        { backgroundColor },
      ]}
    >
      <StatusBar
        style={highContrast ? 'light' : 'dark'}
      />

      <View style={styles.content}>
        {activeScreen === 'explore' ? (
          <ExploreScreen
            largeText={largeText}
            highContrast={highContrast}
          />
        ) : activeScreen === 'gallery' ? (
          
          <PersonalGallery
  largeText={largeText}
  highContrast={highContrast}
/>
 
        ) : (
          <ScrollView
            style={styles.settingsContainer}
            showsVerticalScrollIndicator={false}
          >
            <Text
              style={[
                styles.settingsTitle,
                {
                  color: textColor,
                  fontSize: largeText ? 36 : 30,
                },
              ]}
            >
              Settings
            </Text>

            <Text
              style={[
                styles.description,
                {
                  color: textColor,
                  fontSize: largeText ? 20 : 16,
                },
              ]}
            >
              Personalise your PocketGallery experience.
            </Text>

            <View
              style={[
                styles.settingsCard,
                { backgroundColor: cardColor },
              ]}
            >
              <Text
                style={[
                  styles.sectionTitle,
                  {
                    color: textColor,
                    fontSize: largeText ? 24 : 20,
                  },
                ]}
              >
                Accessibility
              </Text>

              <View style={styles.settingRow}>
                <View style={styles.settingText}>
                  <Text
                    style={[
                      styles.settingLabel,
                      {
                        color: textColor,
                        fontSize: largeText ? 22 : 18,
                      },
                    ]}
                  >
                    Large Text
                  </Text>

                  <Text
                    style={[
                      styles.settingDescription,
                      {
                        color: textColor,
                        fontSize: largeText ? 18 : 14,
                      },
                    ]}
                  >
                    Make text easier to read.
                  </Text>
                </View>

                <Switch
                  value={largeText}
                  disabled={
                    !settingsReady || savingSettings
                  }
                  onValueChange={(value) =>
                    saveSettings(value, highContrast)
                  }
                  accessibilityLabel="Large text"
                  accessibilityRole="switch"
                  trackColor={{
                    false: '#999999',
                    true: '#4169E1',
                  }}
                />
              </View>

              <View style={styles.separator} />

              <View style={styles.settingRow}>
                <View style={styles.settingText}>
                  <Text
                    style={[
                      styles.settingLabel,
                      {
                        color: textColor,
                        fontSize: largeText ? 22 : 18,
                      },
                    ]}
                  >
                    High Contrast
                  </Text>

                  <Text
                    style={[
                      styles.settingDescription,
                      {
                        color: textColor,
                        fontSize: largeText ? 18 : 14,
                      },
                    ]}
                  >
                    Improve text and button visibility.
                  </Text>
                </View>

                <Switch
                  value={highContrast}
                  disabled={
                    !settingsReady || savingSettings
                  }
                  onValueChange={(value) =>
                    saveSettings(largeText, value)
                  }
                  accessibilityLabel="High contrast"
                  accessibilityRole="switch"
                  trackColor={{
                    false: '#999999',
                    true: '#4169E1',
                  }}
                />
              </View>
            </View>

            <View
              style={[
                styles.settingsCard,
                { backgroundColor: cardColor },
              ]}
            >
              <Text
                style={[
                  styles.sectionTitle,
                  {
                    color: textColor,
                    fontSize: largeText ? 24 : 20,
                  },
                ]}
              >
                About PocketGallery
              </Text>

              <Text
                style={[
                  styles.description,
                  {
                    color: textColor,
                    fontSize: largeText ? 20 : 16,
                  },
                ]}
              >
                PocketGallery allows users to manage
                personal photos and explore museum
                artworks.
              </Text>

              <Text
                style={[
                  styles.description,
                  {
                    color: textColor,
                    fontSize: largeText ? 18 : 14,
                  },
                ]}
              >
                Version 1.0
              </Text>
            </View>

            <TouchableOpacity
              style={[
                styles.resetButton,
                { backgroundColor: activeColor },
              ]}
              disabled={
                !settingsReady || savingSettings
              }
              onPress={() =>
                saveSettings(false, false)
              }
              accessibilityRole="button"
              accessibilityLabel="Reset accessibility settings"
            >
              <Text
                style={[
                  styles.tabText,
                  {
                    color: activeTextColor,
                    fontSize: largeText ? 20 : 16,
                  },
                ]}
              >
                Reset Settings
              </Text>
            </TouchableOpacity>
          </ScrollView>
        )}
      </View>

      <View
        style={[
          styles.navigation,
          {
            backgroundColor: cardColor,
            borderTopColor: highContrast
              ? '#ffffff'
              : '#dddddd',
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.tab,
            {
              backgroundColor:
                activeScreen === 'explore'
                  ? activeColor
                  : highContrast
                  ? '#333333'
                  : '#eeeeee',
            },
          ]}
          onPress={() => setActiveScreen('explore')}
          accessibilityRole="tab"
          accessibilityLabel="Explore museum artworks"
          accessibilityState={{
            selected: activeScreen === 'explore',
          }}
        >
          <Text
            style={[
              styles.tabText,
              {
                color:
                  activeScreen === 'explore'
                    ? activeTextColor
                    : textColor,
                fontSize: largeText ? 18 : 16,
              },
            ]}
          >
            Explore Art
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tab,
            {
              backgroundColor:
                activeScreen === 'gallery'
                  ? activeColor
                  : highContrast
                  ? '#333333'
                  : '#eeeeee',
            },
          ]}
          onPress={() => setActiveScreen('gallery')}
          accessibilityRole="tab"
          accessibilityLabel="My personal gallery"
          accessibilityState={{
            selected: activeScreen === 'gallery',
          }}
        >
          <Text
            style={[
              styles.tabText,
              {
                color:
                  activeScreen === 'gallery'
                    ? activeTextColor
                    : textColor,
                fontSize: largeText ? 18 : 16,
              },
            ]}
          >
            My Gallery
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tab,
            {
              backgroundColor:
                activeScreen === 'settings'
                  ? activeColor
                  : highContrast
                  ? '#333333'
                  : '#eeeeee',
            },
          ]}
          onPress={() => setActiveScreen('settings')}
          accessibilityRole="tab"
          accessibilityLabel="Settings"
          accessibilityState={{
            selected: activeScreen === 'settings',
          }}
        >
          <Text
            style={[
              styles.tabText,
              {
                color:
                  activeScreen === 'settings'
                    ? activeTextColor
                    : textColor,
                fontSize: largeText ? 18 : 16,
              },
            ]}
          >
            Settings
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
  },

  content: {
    flex: 1,
  },

  navigation: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 35,
    gap: 8,
  },

  tab: {
    flex: 1,
    minHeight: 50,
    paddingVertical: 15,
    paddingHorizontal: 4,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  tabText: {
    fontWeight: 'bold',
    textAlign: 'center',
  },

  settingsContainer: {
    flex: 1,
    padding: 16,
  },

  settingsTitle: {
    fontWeight: 'bold',
    marginBottom: 10,
  },

  description: {
    marginBottom: 15,
    lineHeight: 26,
  },

  settingsCard: {
    padding: 18,
    borderRadius: 12,
    marginBottom: 20,
  },

  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 15,
  },

  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 10,
  },

  settingText: {
    flex: 1,
  },

  settingLabel: {
    fontWeight: 'bold',
    marginBottom: 5,
  },

  settingDescription: {
    lineHeight: 24,
  },

  separator: {
    height: 1,
    backgroundColor: '#999999',
    marginVertical: 8,
  },

  resetButton: {
    padding: 15,
    minHeight: 50,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },
});
