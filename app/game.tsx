import { COLORS } from '@/app/themes/colors';
import { QuizGame } from '@/components/game/QuizGame';
import { SentenceGame } from '@/components/game/SentenceGame';
import { BaseHeader } from '@/components/layout/BaseHeader';
import { ScreenLayout } from '@/components/layout/ScreenLayout';
import { ThemedText } from '@/components/ui/ThemedText';
import { getWordsByIds } from '@/data/sqlite/word.sqlite';
import { Word } from '@/data/types/word.type';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

export default function GameScreen() {
  const router = useRouter();
  const { ids, type } = useLocalSearchParams<{ ids: string, type?: string }>();
  
  const [words, setWords] = useState<Word[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);

  useEffect(() => {
    const fetchWords = async () => {
      if (!ids) {
        setIsLoading(false);
        return;
      }
      try {
        const idArray = ids.split(',').map((id) => parseInt(id, 10));
        const fetchedWords = await getWordsByIds(idArray);
        setWords(fetchedWords);
      } catch (error) {
        console.error('Error fetching words for game:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchWords();
  }, [ids]);


  const handleFinishWordGame = (isCorrect: boolean) => {
    console.log('Word game finished. Correct:', isCorrect);
    if (currentWordIndex < words.length - 1) {
      setTimeout(() => setCurrentWordIndex(prev => prev + 1), 500);
    } else {
      console.log('Finished all words');
      // Redirect back after finish
      setTimeout(() => router.back(), 1500);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.teal} />
        <ThemedText style={styles.loadingText}>Đang chuẩn bị trò chơi...</ThemedText>
      </View>
    );
  }

  if (words.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ThemedText color={COLORS.error}>Không tìm thấy từ vựng nào.</ThemedText>
      </View>
    );
  }

  const renderGame = () => {
    const word = words[currentWordIndex];
    if (!word) return null;

    switch (type) {
      case 'sentence':
        return (
          <SentenceGame 
            word={word} 
            onFinish={handleFinishWordGame} 
            onClose={() => router.back()} 
          />
        );
      case 'quiz':
      default:
        return (
          <QuizGame 
            word={word} 
            onFinish={handleFinishWordGame} 
            onClose={() => router.back()} 
          />
        );
    }
  };

  return (
    <ScreenLayout>
      <BaseHeader title={type === 'sentence' ? "Đặt câu AI" : "Trò chơi"} />
      {renderGame()}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.screenBg,
  },
  loadingText: {
    marginTop: 16,
  },
});
