import { COLORS } from "@/app/themes/colors";
import { QuizGame } from "@/components/game/QuizGame";
import { SpellingGame } from "@/components/game/SpellingGame";
import { WordScrambleGame } from "@/components/game/WordScrambleGame";
import { BaseHeader } from "@/components/layout/BaseHeader";
import { ScreenLayout } from "@/components/layout/ScreenLayout";
import { AppButton } from "@/components/ui/AppButton";
import { ThemedText } from "@/components/ui/ThemedText";
import { getWordsToStudy } from "@/data/sqlite/word.sqlite";
import { Word } from "@/data/types/word.type";
import { useWordReview } from "@/hooks/use-word-review";
import { MaterialIcons } from "@expo/vector-icons";
import { Audio } from "expo-av";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Speech from "expo-speech";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { FlashcardSettingsModal } from "./components/flashcard/FlashcardSettingsModal";
import { CardLayout, FlipCard } from "./components/flashcard/FlipCard";

type Phase = "FLASHCARDS" | "GAMES" | "COMPLETED";
type GameType = "QUIZ" | "SCRAMBLE" | "SPELLING" | "SENTENCE";

export default function StudyScreen() {
  const router = useRouter();
  const { folderId } = useLocalSearchParams<{ folderId: string }>();
  const { submitReview } = useWordReview();
  const [words, setWords] = useState<Word[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [phase, setPhase] = useState<Phase>("FLASHCARDS");
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentGameType, setCurrentGameType] = useState<GameType>("QUIZ");
  const [isFlipped, setIsFlipped] = useState(false);
  
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const [layout, setLayout] = useState<CardLayout>({
    front: ["word", "ipa"],
    back: ["definition", "example", "image_uri"],
  });
  const [isAutoPlay, setIsAutoPlay] = useState(true);

  useEffect(() => {
    const fetchWords = async () => {
      try {
        const fetchedWords = await getWordsToStudy(parseInt(folderId || "0", 10));
        setWords(fetchedWords);
      } catch (error) {
        console.error("Error fetching study words:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchWords();
  }, [folderId]);

  const getInitialGameForWord = (word: Word) => {
    if (word.status === 0) return "QUIZ";
    // For review words, cycle through games based on status (1-5)
    // Map: 0->QUIZ, 1->SCRAMBLE, 2->SPELLING, 3->SENTENCE, 5->QUIZ
    const gameMap: GameType[] = ["SENTENCE", "QUIZ", "SCRAMBLE"];
    // const gameMap: GameType[] = ["SENTENCE", "QUIZ", "SCRAMBLE", "SPELLING"];
    return gameMap[word.status % 3];
  };

  const handleFinishFlashcardPhase = () => {
    if (words.length > 0) {
      setPhase("GAMES");
      setCurrentWordIndex(0);
      setCurrentGameType(getInitialGameForWord(words[0]));
    }
  };

  const handleNextGame = async (isCorrect: boolean) => {
    const currentWord = words[currentWordIndex];
    const isNewWord = currentWord.status === 0;

    const finalizeWord = async () => {
      // Update word status based on the final game result 
      try {
        await submitReview(currentWord.id, isCorrect);
      } catch (error) {
        console.error("Error submitting review:", error);
      }

      if (currentWordIndex < words.length - 1) {
        const nextIdx = currentWordIndex + 1;
        setCurrentWordIndex(nextIdx);
        setCurrentGameType(getInitialGameForWord(words[nextIdx]));
      } else {
        setPhase("COMPLETED");
      }
    };

    if (isNewWord) {
      // New word sequence: QUIZ -> SCRAMBLE -> SPELLING -> SENTENCE
      if (currentGameType === "QUIZ") {
        setCurrentGameType("SCRAMBLE");
      } else if (currentGameType === "SCRAMBLE") {
        setCurrentGameType("SPELLING");
      // } else if (currentGameType === "SPELLING") {
      //   setCurrentGameType("SENTENCE");
      } else {
        // Complete the entire game sequence for a new word
        await finalizeWord();
      }
    } else {
      // Review word: ONLY 1 game required based on status
      await finalizeWord();
    }
  };

  const handlePlayAudio = async () => {
    const word = words[currentWordIndex];
    if (!word) return;

    if (word.audio_uri) {
      try {
        const { sound } = await Audio.Sound.createAsync({ uri: word.audio_uri });
        await sound.playAsync();
      } catch (error) {
        Speech.speak(word.word, { language: 'en' });
      }
    } else {
      Speech.speak(word.word, { language: 'en' });
    }
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.teal} />
        <ThemedText style={{ marginTop: 12 }}>Đang chuẩn bị bài học...</ThemedText>
      </View>
    );
  }

  if (words.length === 0) {
    return (
      <ScreenLayout>
        <BaseHeader title="Học tập" />
        <View style={styles.center}>
          <ThemedText type="h3" color={COLORS.gray}>🎉 Tuyệt vời!</ThemedText>
          <ThemedText align="center" style={{ marginTop: 8, paddingHorizontal: 40 }}>
            Tất cả từ vựng trong bộ này đều đã được học.
          </ThemedText>
          <AppButton 
            title="Quay lại" 
            onPress={() => router.back()} 
            style={{ marginTop: 24 }}
            type="primary"
          />
        </View>
      </ScreenLayout>
    );
  }

  // --- FLASHCARD PHASE ---
  if (phase === "FLASHCARDS") {
    const currentWord = words[currentWordIndex];
    const progress = ((currentWordIndex + 1) / words.length) * 100;

    return (
      <ScreenLayout>
        <BaseHeader 
          title="Bước 1: Ghi nhớ" 
          onRightPress={() => setIsSettingsVisible(true)} 
          rightIcon="settings" 
        />
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: `${progress}%` }]} />
        </View>

        <ScrollView contentContainerStyle={styles.flashcardContent}>
          <View style={[styles.statsHeader, { justifyContent: 'space-between', paddingHorizontal: 10 }]}>
            <View style={{ width: 24 }} />
            <ThemedText weight="bold" color={COLORS.teal}>
              Từ {currentWordIndex + 1} / {words.length}
            </ThemedText>
            <TouchableOpacity 
              onPress={() => router.push({ 
                pathname: '/add-word', 
                params: { wordId: currentWord.id, folderId: folderId || "" } 
              })}
            >
              <MaterialIcons name="edit" size={24} color={COLORS.teal} />
            </TouchableOpacity>
          </View>

          <FlipCard 
            card={currentWord}
            isFlipped={isFlipped}
            onFlip={() => {
              setIsFlipped(!isFlipped);
              if (!isFlipped && isAutoPlay) {
                handlePlayAudio();
              }
            }}
            onPlay={handlePlayAudio}
            layout={layout}
          />

          <View style={styles.flashcardActions}>
            <AppButton 
              title="Từ trước đó" 
              onPress={() => {
                  setCurrentWordIndex(currentWordIndex - 1);
                  setIsFlipped(false);
              }}
              disabled={currentWordIndex === 0}
              type="outline" 
              icon="arrow-back" 
              style={{ flex: 1.5 }}
            />
            {currentWordIndex < words.length - 1 ? (
              <AppButton 
                title="Tiếp theo" 
                onPress={() => {
                    setCurrentWordIndex(currentWordIndex + 1);
                    setIsFlipped(false);
                }} 
                type="primary" 
                icon="arrow-forward"
                iconPosition="right"
                style={{ flex: 1.5 }}
              />
            ) : (
              <AppButton 
                title="Bắt đầu luyện tập" 
                onPress={handleFinishFlashcardPhase} 
                type="primary" 
                style={{ flex: 1.5 }}
                icon="play-arrow"
                iconPosition="right"
              />
            )}
          </View>
        </ScrollView>

        <FlashcardSettingsModal
          visible={isSettingsVisible}
          onClose={() => setIsSettingsVisible(false)}
          layout={layout}
          onLayoutChange={setLayout}
          isAutoPlay={isAutoPlay}
          onAutoPlayChange={setIsAutoPlay}
        />
      </ScreenLayout>
    );
  }

  // --- GAMES PHASE ---
  if (phase === "GAMES") {
    const currentWord = words[currentWordIndex];
    
    return (
      <ScreenLayout>
        <BaseHeader 
          title="Bước 2: Luyện tập" 
        />
        {currentGameType === "QUIZ" && (
          <QuizGame 
            word={currentWord} 
            otherWords={words}
            onFinish={(correct) => handleNextGame(correct)} 
            onClose={() => router.back()} 
          />
        )}
        {currentGameType === "SCRAMBLE" && (
          <WordScrambleGame 
            word={currentWord} 
            onFinish={(correct) => handleNextGame(correct)} 
            onClose={() => router.back()} 
          />
        )}
        {currentGameType === "SPELLING" && (
          <SpellingGame 
            word={currentWord} 
            onFinish={(correct) => handleNextGame(correct)} 
            onClose={() => router.back()} 
          />
        )}
        {/* {currentGameType === "SENTENCE" && (
          <SentenceGame 
            word={currentWord} 
            onFinish={(correct) => handleNextGame(correct)} 
            onClose={() => router.back()} 
          />
        )} */}
      </ScreenLayout>
    );
  }

  // --- COMPLETED PHASE ---
  return (
    <ScreenLayout>
      <View style={styles.center}>
        <ThemedText type="h1" align="center">Hoàn thành! 🎊</ThemedText>
        <ThemedText type="h3" color={COLORS.teal} align="center" style={{ marginTop: 12 }}>
          Bạn đã học xong {words.length} từ mới
        </ThemedText>
        <AppButton 
          title="Về trang chủ" 
          onPress={() => router.replace("/(tabs)")} 
          style={{ marginTop: 40, width: '80%' }}
          type="primary"
          borderRadius={16}
        />
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  flashcardContent: {
    padding: 20,
    alignItems: "center",
  },
  progressBarContainer: {
    height: 4,
    backgroundColor: COLORS.grayLight,
  },
  progressBar: {
    height: "100%",
    backgroundColor: COLORS.teal,
  },
  statsHeader: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
  },
  flashcardActions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginTop: 20,
  },
});
