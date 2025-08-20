import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useRef } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const slides = [
  { 
    title: 'Unlock All Questions', 
    subtitle: 'Explore all questions from spicy to soul-deep. No limits, no filters.',
    image: require('@/assets/images/unlock.png'),
    colors: ['#FFEFD5', '#FFDAB9'] as const,
  },
  { 
    title: 'New Content Every Month', 
    subtitle: 'Fresh questions and new decks released weekly to keep things exciting.',
    image: require('@/assets/images/new.png'),
    colors: ['#E0FFFF', '#AFEEEE'] as const,
  },
  { 
    title: 'Cancel Anytime', 
    subtitle: 'No pressure. Cancel whenever you like.',
    image: require('@/assets/images/cancel.png'),
    colors: ['#FFFACD', '#FAFAD2'] as const,
  },
  { 
    title: 'Perfect Your Relationship', 
    subtitle: 'Use expert-backed questions designed to build trust and deepen emotional intimacy.',
    image: require('@/assets/images/heart.png'),
    colors: ['#FFE4E1', '#FFB6C1'] as const,
  },
];

const { width, height } = Dimensions.get('window');
const SLIDE_WIDTH = width * 0.7;
const SLIDE_SPACING = 20;
const SNAP_INTERVAL = SLIDE_WIDTH + SLIDE_SPACING;

export default function UpgradeToPro() {
  const navigation = useNavigation();
  const scrollX = useRef(new Animated.Value(0)).current;

  return (
    <View style={styles.container}>
      {/* Back Button */}
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Ionicons name="arrow-back" size={24} color="black" />
      </TouchableOpacity>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.header}>UPGRADE TO PRO</Text>

        {/* Slide Section */}
        <Animated.ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={SNAP_INTERVAL}
          contentContainerStyle={{
            paddingHorizontal: (width - SLIDE_WIDTH) / 2,
          }}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: false }
          )}
          scrollEventThrottle={16}
        >
          {slides.map((slide, index) => (
            <View key={index} style={styles.slide}>
              <LinearGradient
                colors={slide.colors}
                style={styles.gradientBackground}
              >
                <View style={styles.imageContainer}>
                  <Image source={slide.image} style={styles.unlockImage} resizeMode="contain" />
                </View>
                <View style={styles.textContainer}>
                  <Text style={styles.slideTitle}>{slide.title}</Text>
                  <Text style={styles.slideSubtitle}>{slide.subtitle}</Text>
                </View>
              </LinearGradient>
            </View>
          ))}
        </Animated.ScrollView>

        {/* Dots */}
        <View style={styles.dots}>
          {slides.map((_, index) => {
            const inputRange = [
              (index - 1) * SNAP_INTERVAL,
              index * SNAP_INTERVAL,
              (index + 1) * SNAP_INTERVAL,
            ];

            const scaleAnim = scrollX.interpolate({
              inputRange,
              outputRange: [1, 1.4, 1],
              extrapolate: 'clamp',
            });

            const opacityAnim = scrollX.interpolate({
              inputRange,
              outputRange: [0.4, 1, 0.4],
              extrapolate: 'clamp',
            });

            return (
              <Animated.View
                key={index}
                style={[
                  styles.dot,
                  {
                    transform: [{ scale: scaleAnim }],
                    opacity: opacityAnim,
                  },
                ]}
              />
            );
          })}
        </View>

        {/* Promo Text & Button */}
        <View style={styles.bottomContent}>
          <Text style={styles.promo}>Join over 50,000 happy couples</Text>

          <TouchableOpacity style={styles.unlockButton}>
            <Text style={styles.unlockButtonText}>Unlock now</Text>
          </TouchableOpacity>

          <Text style={styles.price}>£3.49 a week, auto renews</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF7F0',
    paddingTop: height * 0.12,
  },
  scrollContent: {
    alignItems: 'center',
    paddingBottom: 40,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
  },
  header: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 30,
    textAlign: 'center',
  },
  slide: {
    width: SLIDE_WIDTH,
    height: SLIDE_WIDTH,
    borderRadius: 20,
    marginRight: SLIDE_SPACING,
    overflow: 'hidden',
    borderWidth: 0.5, // Thin outline
    borderColor: 'rgba(0,0,0,0.2)', // Subtle color
  },
  gradientBackground: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 10,
  },
  unlockImage: {
    width: 90,
    height: 90,
  },
  textContainer: {
    alignItems: 'center',
    paddingBottom: 10,
  },
  slideTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 10,
    textAlign: 'center',
  },
  slideSubtitle: {
    fontSize: 14,
    color: '#444',
    textAlign: 'center',
    lineHeight: 20,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 15,
    marginTop: 10,
  },
  dot: {
    height: 8,
    width: 8,
    borderRadius: 4,
    backgroundColor: '#000',
    marginHorizontal: 5,
  },
  bottomContent: {
    alignItems: 'center',
    marginTop: 10,
  },
  promo: {
    fontSize: 14,
    color: '#000',
    marginBottom: 10,
    textAlign: 'center',
  },
  unlockButton: {
    backgroundColor: '#FFC55C',
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 24,
    marginBottom: 8,
  },
  unlockButtonText: {
    fontWeight: '600',
    fontSize: 16,
    color: '#000',
  },
  price: {
    fontSize: 13,
    color: '#555',
  },
});
