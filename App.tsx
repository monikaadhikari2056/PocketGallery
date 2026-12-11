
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

type Screen = 'explore' | 'gallery' | 'settings';

export default function App() {
  const [activeScreen, setActiveScreen] =
    useState<Screen>('explore');

  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [settingsReady, setSettingsReady] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  // Load saved accessibility settings
  useEffect(() => {
    async function loadSettings() {
      try {
        const saved = await AsyncStorage.getItem(SETTINGS_KEY);

        if (saved) {
          const settings = JSON.parse(saved);

          setLargeText(settings.largeText === true);
          setHighContrast(settings.highContrast === true);
        }
      } catch {
        Alert.alert(
          'Settings error',
          'Unable to load saved settings. Default settings will be used.'
        );
      } finally {
        setSettingsReady(true);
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
        'Settings error',
        'Unable to save settings. Please try again.'
      );
    } finally {
      setSavingSettings(false);
    }
  }

  const backgroundColor = highContrast
    ? '#000000'
    : '#F5F5F5';

  const textColor = highContrast
    ? '#FFFFFF'
    : '#222222';

  const cardColor = highContrast
    ? '#222222'
    : '#FFFFFF';

  const activeColor = highContrast
    ? '#FFFF00'
    : '#4169E1';

  const activeTextColor = highContrast
    ? '#000000'
    : '#FFFFFF';

  const inactiveColor = highContrast
    ? '#333333'
    : '#EEEEEE';

  const tabs: {
    id: Screen;
    title: string;
    label: string;
  }[] = [
    {
      id: 'explore',
      title: 'Explore Art',
      label: 'Explore museum artworks',
    },
    {
      id: 'gallery',
      title: 'My Gallery',
      label: 'My personal gallery',
    },
    {
      id: 'settings',
      title: 'Settings',
      label: 'Accessibility settings',
    },
  ];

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

        {/* Explore museum artworks */}

        {activeScreen === 'explore' && (
          <ExploreScreen
            largeText={largeText}
            highContrast={highContrast}
          />
        )}

        {/* Personal gallery */}

        {activeScreen === 'gallery' && (
          <PersonalGallery
            largeText={largeText}
            highContrast={highContrast}
          />
        )}

        {/* Settings screen */}

        {activeScreen === 'settings' && (
          <ScrollView
            style={styles.settingsContainer}
            contentContainerStyle={styles.settingsContent}
            showsVerticalScrollIndicator={false}
          >
            <Text
              accessibilityRole="header"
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
                accessibilityRole="header"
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

              {/* Large text setting */}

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
                  disabled={!settingsReady || savingSettings}
                  onValueChange={(value) =>
                    saveSettings(value, highContrast)
                  }
                  accessibilityLabel="Large text"
                  accessibilityHint="Changes the size of text"
                  accessibilityRole="switch"
                  trackColor={{
                    false: '#999999',
                    true: activeColor,
                  }}
                />
              </View>

              <View style={styles.separator} />

              {/* High contrast setting */}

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
                  disabled={!settingsReady || savingSettings}
                  onValueChange={(value) =>
                    saveSettings(largeText, value)
                  }
                  accessibilityLabel="High contrast"
                  accessibilityHint="Improves colour contrast"
                  accessibilityRole="switch"
                  trackColor={{
                    false: '#999999',
                    true: activeColor,
                  }}
                />
              </View>
            </View>

            {/* Settings feedback */}

            {savingSettings && (
              <Text
                accessibilityLiveRegion="polite"
                style={{
                  color: textColor,
                  fontSize: largeText ? 18 : 14,
                  marginBottom: 15,
                }}
              >
                Saving settings...
              </Text>
            )}

            {/* About application */}

            <View
              style={[
                styles.settingsCard,
                { backgroundColor: cardColor },
              ]}
            >
              <Text
                accessibilityRole="header"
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
                PocketGallery allows users to explore artworks
                from the Cleveland Museum of Art and manage
                their personal photo gallery.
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
                Developed using React Native and Expo.
              </Text>

              <Text
                style={{
                  color: textColor,
                  fontSize: largeText ? 18 : 14,
                }}
              >
                Version 1.0
              </Text>
            </View>

            {/* Reset settings */}

            <TouchableOpacity
              style={[
                styles.resetButton,
                {
                  backgroundColor: activeColor,
                  opacity: savingSettings ? 0.6 : 1,
                },
              ]}
              disabled={!settingsReady || savingSettings}
              onPress={() => saveSettings(false, false)}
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

      {/* Bottom navigation */}

      <View
        style={[
          styles.navigation,
          {
            backgroundColor: cardColor,
            borderTopColor: highContrast
              ? '#FFFFFF'
              : '#DDDDDD',
          },
        ]}
      >
        {tabs.map((tab) => {
          const selected = activeScreen === tab.id;

          return (
            <TouchableOpacity
              key={tab.id}
              style={[
                styles.tab,
                {
                  backgroundColor: selected
                    ? activeColor
                    : inactiveColor,
                },
              ]}
              onPress={() => setActiveScreen(tab.id)}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected }}
            >
              <Text
                style={[
                  styles.tabText,
                  {
                    color: selected
                      ? activeTextColor
                      : textColor,
                    fontSize: largeText ? 18 : 16,
                  },
                ]}
              >
                {tab.title}
              </Text>
            </TouchableOpacity>
          );
        })}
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
  },

  settingsContent: {
    padding: 16,
    paddingBottom: 30,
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
