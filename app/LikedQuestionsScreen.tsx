// app/LikedQuestionsScreen.tsx
import BackButton from '@/components/BackButton';
import { storage } from '@/lib/storage';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface Question {
  id: string;
  text: string;
  category: string;
  order: number;
}

export default function LikedQuestionsScreen() {
  const [likedQuestions, setLikedQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLikedQuestions = async () => {
      try {
        setLoading(true);
        const likedIdsJson = await storage.getItem('likedQuestionIds');
        const likedIds: string[] = likedIdsJson ? JSON.parse(likedIdsJson) : [];

        if (likedIds.length === 0) {
          setLikedQuestions([]);
          setLoading(false);
          return;
        }

        const { data, error } = await supabase
          .from('questions')
          .select('id, text, category, order')
          .in('id', likedIds)
          .order('order', { ascending: true });

        if (error) {
          console.error('Error fetching liked questions:', error);
          setLikedQuestions([]);
        } else {
          // Maintain original liked order
          const sortedData = likedIds
            .map((id) => data.find((q) => q.id === id))
            .filter(Boolean) as Question[];

          setLikedQuestions(sortedData);
        }
      } catch (err) {
        console.error('Error loading liked questions:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLikedQuestions();
  }, []);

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

      const updatedLikedIds = currentLikedIds.filter((id) => id !== questionId);
      await saveLikedQuestions(updatedLikedIds);

      setLikedQuestions((prev) => prev.filter((q) => q.id !== questionId));
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const formatCategory = (category: string) => {
    return category
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <BackButton />
        <ActivityIndicator size="large" color="black" />
        <Text style={{ marginTop: 12 }}>Loading liked questions...</Text>
      </View>
    );
  }

  if (likedQuestions.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <BackButton />
        <Text>No liked questions yet.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <BackButton />
      <Text style={styles.title}>Liked Questions</Text>
      <FlatList
        data={likedQuestions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.questionText}>{item.text}</Text>
            <Text style={styles.categoryText}>{formatCategory(item.category)}</Text>
            <TouchableOpacity
              style={styles.heartButton}
              onPress={() => toggleLike(item.id)}
            >
              <Ionicons name="heart" size={24} color="red" />
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF6F0',
    paddingHorizontal: 16,
    paddingTop: 60,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 20,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 16,
    paddingRight: 48, // Prevents text from overlapping heart
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'black',
    position: 'relative',
  },
  questionText: {
    fontSize: 16,
    fontWeight: '600',
  },
  categoryText: {
    fontSize: 14,
    color: 'gray',
    marginTop: 4,
  },
  heartButton: {
    position: 'absolute',
    right: 16,
    top: '50%',
    transform: [{ translateY: -12 }],
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF6F0',
    paddingTop: 60,
  },
});
