// app/QuestionScreen.tsx
import BackButton from '@/components/BackButton';
import SettingsMenu from '@/components/SettingsMenu';
import { storage } from '@/lib/storage';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const { height: screenHeight } = Dimensions.get('window');

interface Question {
  id: string;
  text: string;
  category: string;
  order: number;
}

export default function QuestionScreen() {
  const { category } = useLocalSearchParams();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showScrollPrompt, setShowScrollPrompt] = useState(true);
  const [likedQuestions, setLikedQuestions] = useState<Set<string>>(new Set());

  const flatListRef = useRef<FlatList>(null);

  const loadLikedQuestions = async () => {
    try {
      const likedIdsJson = await storage.getItem('likedQuestionIds');
      if (likedIdsJson) {
        const likedIds: string[] = JSON.parse(likedIdsJson);
        setLikedQuestions(new Set(likedIds));
      }
    } catch (error) {
      console.error('Error loading liked questions:', error);
    }
  };

  const saveLikedQuestions = async (updatedLikedIds: string[]) => {
    try {
      await storage.setItem('likedQuestionIds', JSON.stringify(updatedLikedIds));
    } catch (error) {
      console.error('Error saving liked questions:', error);
    }
  };

  const toggleLike = async (questionId: string) => {
    try {
      const likedIdsJson = await storage.getItem('likedQuestionIds');
      let currentLikedIds: string[] = likedIdsJson ? JSON.parse(likedIdsJson) : [];

      if (currentLikedIds.includes(questionId)) {
        const updatedLikedIds = currentLikedIds.filter(id => id !== questionId);
        await saveLikedQuestions(updatedLikedIds);
        setLikedQuestions(prev => {
          const newSet = new Set(prev);
          newSet.delete(questionId);
          return newSet;
        });
      } else {
        const updatedLikedIds = [...currentLikedIds, questionId];
        await saveLikedQuestions(updatedLikedIds);
        setLikedQuestions(prev => new Set([...prev, questionId]));
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);

      const cleanedCategory = Array.isArray(category)
        ? category[0]?.trim()
        : String(category).trim();

      const { data } = await supabase
        .from('questions')
        .select('id, text, category, order')
        .eq('category', cleanedCategory)
        .order('order', { ascending: true });

      setQuestions(data || []);
      setLoading(false);
    };

    if (category) {
      fetchQuestions();
    }
  }, [category]);

  useEffect(() => {
    loadLikedQuestions();
  }, []);

  const handleViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      const index = viewableItems[0].index;
      if (index !== null && index !== currentIndex) {
        setCurrentIndex(index);
        setShowScrollPrompt(false);
      }
    }
  }).current;

  const viewConfigRef = useRef({ viewAreaCoveragePercentThreshold: 50 });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="black" />
        <Text style={{ marginTop: 12 }}>Loading questions...</Text>
      </View>
    );
  }

  if (!questions || questions.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <Text>No questions available for category: {String(category)}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Fixed Overlay Elements */}
      <View style={styles.fixedOverlay}>
        <BackButton />
        <View style={styles.topRow}>
          <Text style={styles.progressText}>{currentIndex + 1}/{questions.length}</Text>
        </View>

        {showScrollPrompt && (
          <View style={styles.scrollPrompt}>
            <Text style={styles.scrollText}>Swipe up</Text>
            <Ionicons name="arrow-down" size={24} color="black" />
          </View>
        )}

        <SettingsMenu />
      </View>

      {/* Snapping FlatList */}
      <FlatList
        ref={flatListRef}
        data={questions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.questionContainer}>
            <View style={styles.centerWrapper}>
              <View style={styles.card}>
                <Text style={styles.questionText}>{item.text}</Text>
              </View>
              <TouchableOpacity
                style={styles.heartButton}
                onPress={() => toggleLike(item.id)}
              >
                <Ionicons
                  name={likedQuestions.has(item.id) ? "heart" : "heart-outline"}
                  size={28}
                  color={likedQuestions.has(item.id) ? "red" : "black"}
                />
              </TouchableOpacity>
            </View>
          </View>
        )}
        pagingEnabled
        snapToInterval={screenHeight}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        onViewableItemsChanged={handleViewableItemsChanged}
        viewabilityConfig={viewConfigRef.current}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF6F0',
  },
  questionContainer: {
    height: screenHeight,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  centerWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  card: {
    width: 260,
    height: 320,
    backgroundColor: 'white',
    borderRadius: 37,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    borderWidth: 7,
    borderColor: 'black',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 5,
  },
  questionText: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  heartButton: {
    position: 'absolute',
    right: -35,
    top: '50%',
    marginTop: -14,
  },
  fixedOverlay: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'box-none',
    zIndex: 1000,
  },
  topRow: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  progressText: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  scrollPrompt: {
    position: 'absolute',
    bottom: 80,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  scrollText: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF6F0',
  },
});
