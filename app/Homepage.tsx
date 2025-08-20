// HomePage.tsx
import SettingsMenu from '@/components/SettingsMenu';
import { Stack, useRouter } from 'expo-router';
import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

export default function HomePage() {
  const router = useRouter();

  const goToCategory = (category: string) => {
    router.push({ pathname: '/QuestionScreen', params: { category } });
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <SettingsMenu />

      <TouchableOpacity
        style={styles.proButton}
        onPress={() => router.push('/UpgradeToPro')}
      >
        <Text style={styles.proButtonText}>UNLOCK PRO</Text>
      </TouchableOpacity>

      <View style={styles.grid}>
        <TouchableOpacity
          style={[styles.card, { backgroundColor: '#87C5E5' }]}
          onPress={() => goToCategory('icebreaker')}
        >
          <Image source={require('@/assets/images/ice.png')} style={styles.icon} />
          <Text style={styles.cardText}>Icebreaker</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.card, { backgroundColor: '#5E586E' }]}
          onPress={() => goToCategory('deep_convos')}
        >
          <Image source={require('@/assets/images/deep.png')} style={styles.icon} />
          <Text style={styles.cardText}>Deep Convos</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.card, { backgroundColor: '#E06A4E' }]}
          onPress={() => goToCategory('boundaries')}
        >
          <Image source={require('@/assets/images/boundaries.png')} style={styles.icon} />
          <Text style={styles.cardText}>Boundaries</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.card, { backgroundColor: '#E89BA4' }]}
          onPress={() => goToCategory('emotional_intimacy')}
        >
          <Image source={require('@/assets/images/intimacy.png')} style={styles.icon} />
          <Text style={styles.cardText}>Emotional Intimacy</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.card, { backgroundColor: '#C14458' }]}
          onPress={() => goToCategory('spicy')}
        >
          <Image source={require('@/assets/images/spicy.png')} style={styles.icon} />
          <Text style={styles.cardText}>Spicy</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8F4',
    paddingHorizontal: 20,
    paddingTop: 50,
    alignItems: 'center',
  },
  proButton: {
    backgroundColor: '#FDC47F',
    paddingVertical: 14,
    paddingHorizontal: 36,
    borderRadius: 12,
    marginBottom: 40,
    borderWidth: 1,
    borderColor: '#000',
  },
  proButtonText: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#000',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 20,
  },
  card: {
    width: 130,
    height: 130,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
  cardText: {
    marginTop: 8,
    color: '#000',
    fontWeight: '600',
    textAlign: 'center',
    fontSize: 14,
  },
  icon: {
    width: 50,
    height: 50,
    resizeMode: 'contain',
  },
});
