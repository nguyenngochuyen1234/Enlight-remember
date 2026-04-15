import { COLORS } from '@/app/themes/colors';
import { BaseHeader } from '@/components/layout/BaseHeader';
import { ScreenLayout } from '@/components/layout/ScreenLayout';
import { ThemedText } from '@/components/ui/ThemedText';
import { getWordsByIds } from '@/data/sqlite/word.sqlite';
import { Word } from '@/data/types/word.type';
import { useAppSelector } from '@/store/hooks';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { QuizGame } from '@/components/game/QuizGame';
import { SpellingGame } from '@/components/game/SpellingGame';
import { WordScrambleGame } from '@/components/game/WordScrambleGame';

type GameMode = 'QUIZ' | 'SCRAMBLE' | 'SPELLING' ;
// type GameMode = 'QUIZ' | 'SCRAMBLE' | 'SPELLING' | 'SENTENCE';
const GAME_MODES: GameMode[] = ['QUIZ', 'SCRAMBLE', 'SPELLING' /*, 'SENTENCE'*/];

interface GameTask {
  word: Word;
  mode: GameMode;
}

export default function GameScreen() {
  const router = useRouter();
  const { ids, type } = useLocalSearchParams<{ ids: string, type?: string }>();
  const { srmStages } = useAppSelector((state) => state.words);
  
  const [tasks, setTasks] = useState<GameTask[]>([]);
  const [allWords, setAllWords] = useState<Word[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0);

  useEffect(() => {
    const fetchWords = async () => {
      if (!ids) {
        setIsLoading(false);
        return;
      }
      try {
        const idArray = ids.split(',').map((id) => parseInt(id, 10));
        const fetchedWords = await getWordsByIds(idArray);
        setAllWords(fetchedWords);
        
        const newTasks: GameTask[] = [];
        
        // Tổng số lượng Memory Stages lấy từ Thống kê (mặc định 6 nếu rỗng)
        const NUM_MEMORY_STAGES = srmStages.length > 0 ? srmStages.length : 6; 
        const NUM_GAMES = GAME_MODES.length;

        fetchedWords.forEach((word) => {
          if (word.status === 0) {
            // Từ mới (status = 0) luôn chạy 3 game cố định
            newTasks.push({ word, mode: 'QUIZ' });
            newTasks.push({ word, mode: 'SCRAMBLE' });
            newTasks.push({ word, mode: 'SPELLING' });
          } else {
            // Từ đang học (status > 0) ánh xạ sang game phụ thuộc vào Memory Stages
            const status = word.status || 1;
            let gameIndex = Math.floor(((status - 1) * NUM_GAMES) / NUM_MEMORY_STAGES);
            
            // Giới hạn index an toàn tránh vượt mảng
            if (gameIndex < 0) gameIndex = 0;
            if (gameIndex >= NUM_GAMES) gameIndex = NUM_GAMES - 1;

            newTasks.push({ word, mode: GAME_MODES[gameIndex] });
          }
        });

        setTasks(newTasks);
      } catch (error) {
        console.error('Error fetching words for game:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchWords();
  }, [ids, srmStages.length]);

  const handleFinishWordGame = (isCorrect: boolean) => {
    console.log('Word game finished. Correct:', isCorrect);
    if (currentTaskIndex < tasks.length - 1) {
      setTimeout(() => setCurrentTaskIndex(prev => prev + 1), 500);
    } else {
      console.log('Finished all tasks');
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

  if (tasks.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ThemedText color={COLORS.error}>Không tìm thấy từ vựng nào.</ThemedText>
      </View>
    );
  }

  const renderGame = () => {
    const task = tasks[currentTaskIndex];
    if (!task) return null;

    switch (task.mode) {
      case 'SCRAMBLE':
        return (
          <WordScrambleGame 
            word={task.word} 
            onFinish={handleFinishWordGame} 
            onClose={() => router.back()} 
          />
        );
      case 'SPELLING':
        return (
          <SpellingGame 
            word={task.word} 
            onFinish={handleFinishWordGame} 
            onClose={() => router.back()} 
          />
        );
      // case 'SENTENCE':
      //   return (
      //     <SentenceGame 
      //       word={task.word} 
      //       onFinish={handleFinishWordGame} 
      //       onClose={() => router.back()} 
      //     />
      //   );
      case 'QUIZ':
      default:
        return (
          <QuizGame 
            word={task.word} 
            otherWords={allWords}
            onFinish={handleFinishWordGame} 
            onClose={() => router.back()} 
          />
        );
    }
  };

  return (
    <ScreenLayout>
      <BaseHeader title={type === 'study' ? "Học từ mới" : (type === 'sentence' ? "Đặt câu AI" : "Trò chơi")} />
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
