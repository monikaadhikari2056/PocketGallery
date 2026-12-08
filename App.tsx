
import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import ExploreScreen from './screens/ExploreScreen';
import PersonalGallery from './PersonalGallery';

export default function App() {
  const [activeScreen, setActiveScreen] =
    useState<'explore' | 'gallery'>('explore');

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.content}>
        {activeScreen === 'explore' ? (
          <ExploreScreen />
        ) : (
          <PersonalGallery />
        )}
      </View>

      <View style={styles.navigation}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeScreen === 'explore' && styles.activeTab,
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
              activeScreen === 'explore' &&
                styles.activeTabText,
            ]}
          >
            Explore Art
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tab,
            activeScreen === 'gallery' && styles.activeTab,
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
              activeScreen === 'gallery' &&
                styles.activeTabText,
            ]}
          >
            My Gallery
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 60,
  },

  content: {
    flex: 1,
  },

  navigation: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#dddddd',
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 35,
    gap: 10,
  },

  tab: {
    flex: 1,
    minHeight: 50,
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eeeeee',
  },

  activeTab: {
    backgroundColor: '#4169E1',
  },

  tabText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },

  activeTabText: {
    color: '#ffffff',
  },
});
