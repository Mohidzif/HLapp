import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Linking,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

const screenHeight = Dimensions.get('window').height;
const MENU_HEIGHT = 400;

export default function SettingsMenu() {
  const [menuVisible, setMenuVisible] = useState(false);
  const slideAnim = useRef(new Animated.Value(screenHeight)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const router = useRouter();

  const openMenu = () => {
    setMenuVisible(true);
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closeMenu = () => {
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: MENU_HEIGHT,
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setMenuVisible(false);
    });
  };

  const handleLinkPress = async (url: string) => {
    try {
      await Linking.openURL(url);
      setTimeout(() => closeMenu(), 500);
    } catch (error) {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
        setTimeout(() => closeMenu(), 500);
      }
    }
  };

  const handleLikedQuestionsPress = () => {
    closeMenu();
    setTimeout(() => router.push('/LikedQuestionsScreen'), 300);
  };

  const handleTikTokPress = () => {
    handleLinkPress('https://www.tiktok.com/@halallove78.8');
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: (evt, gestureState) => {
        return Math.abs(gestureState.dy) > 10;
      },
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        return Math.abs(gestureState.dy) > 10;
      },
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          slideAnim.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > 100) {
          closeMenu();
        } else {
          Animated.spring(slideAnim, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const handleOverlayPress = (event: any) => {
    if (event.target === event.currentTarget) {
      closeMenu();
    }
  };

  return (
    <>
      <TouchableOpacity style={styles.settingsIcon} onPress={openMenu}>
        <Ionicons name="settings-outline" size={24} color="black" />
      </TouchableOpacity>

      {menuVisible && (
        <TouchableWithoutFeedback onPress={handleOverlayPress}>
          <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
            <Animated.View
              style={[
                styles.menuContainer,
                { transform: [{ translateY: slideAnim }] },
              ]}
              {...panResponder.panHandlers}
            >
              <View style={styles.dragBar} />
              <View style={styles.menuContent}>
                <Text style={styles.menuItem}>Rate us</Text>
                <Text style={styles.menuItem}>Manage Subscription</Text>

                {/* Updated pressable Liked Questions item */}
                <Pressable
                  style={({ pressed }) => [
                    styles.menuItem,
                    pressed && { backgroundColor: 'rgba(0,0,0,0.05)' },
                  ]}
                  onPress={handleLikedQuestionsPress}
                >
                  <Text style={{ fontWeight: '500' }}>Liked Questions</Text>
                </Pressable>

                <Text style={styles.menuItem}>Contact Support</Text>
                
                {/* Updated pressable TikTok item - same as Liked Questions */}
                <Pressable
                  style={({ pressed }) => [
                    styles.menuItem,
                    pressed && { backgroundColor: 'rgba(0,0,0,0.05)' },
                  ]}
                  onPress={handleTikTokPress}
                >
                  <Text style={{ fontWeight: '500' }}>Follow us on social media</Text>
                </Pressable>
                
                <Text style={styles.menuItem}>Delete my account</Text>

                <View style={styles.footerRow}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.linkButton,
                      pressed && styles.linkButtonPressed,
                    ]}
                    onPress={() =>
                      handleLinkPress(
                        'https://halallovegame.wordpress.com/privacy-policy/'
                      )
                    }
                  >
                    <Text style={styles.footerText}>Privacy</Text>
                  </Pressable>
                  <Pressable
                    style={({ pressed }) => [
                      styles.linkButton,
                      pressed && styles.linkButtonPressed,
                    ]}
                    onPress={() =>
                      handleLinkPress(
                        'https://halallovegame.wordpress.com/terms-of-service/'
                      )
                    }
                  >
                    <Text style={styles.footerText}>Terms</Text>
                  </Pressable>
                </View>
              </View>
            </Animated.View>
          </Animated.View>
        </TouchableWithoutFeedback>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  settingsIcon: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 100,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 99,
  },
  menuContainer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: MENU_HEIGHT,
    backgroundColor: '#FFEBDD',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  dragBar: {
    width: 60,
    height: 6,
    backgroundColor: '#888',
    borderRadius: 3,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 10,
  },
  menuContent: {
    paddingHorizontal: 20,
  },
  menuItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#000',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  linkButton: {
    padding: 15,
    minWidth: 80,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 8,
  },
  linkButtonPressed: {
    backgroundColor: 'rgba(0,0,0,0.15)',
    transform: [{ scale: 0.98 }],
  },
  footerText: {
    fontWeight: 'bold',
  },
});