import { COLORS } from "@/app/themes/colors";
import { BaseHeader } from "@/components/layout/BaseHeader";
import { ScreenLayout } from "@/components/layout/ScreenLayout";
import { AppButton } from "@/components/ui/AppButton";
import { ThemedText } from "@/components/ui/ThemedText";
import { getWordsByFolder, getWordsByIds } from "@/data/sqlite/word.sqlite";
import { Word } from "@/data/types/word.type";
import { Audio } from "expo-av";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Speech from "expo-speech";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  PanResponder,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { FlashcardSettingsModal } from "./components/flashcard/FlashcardSettingsModal";
import { CardLayout, FlipCard } from "./components/flashcard/FlipCard";

const { width } = Dimensions.get("window");

export default function FlashcardScreen() {
  const router = useRouter();
  const { ids, folderId } = useLocalSearchParams<{ ids: string; folderId: string }>();

  const [cards, setCards] = useState<Word[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [rememberedCards, setRememberedCards] = useState<Set<string>>(new Set());
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const [speechRate, setSpeechRate] = useState(1.0);
  const [layout, setLayout] = useState<CardLayout>({
    front: ["word", "ipa"],
    back: ["definition", "example", "image_uri"],
  });
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  
  const flipAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const fetchCards = async () => {
      if (!ids && !folderId) {
        setIsLoading(false);
        return;
      }
      try {
        let fetchedWords: Word[] = [];
        if (ids) {
          const idArray = ids.split(",").map((id) => parseInt(id, 10));
          fetchedWords = await getWordsByIds(idArray);
        } else if (folderId) {
          fetchedWords = await getWordsByFolder(parseInt(folderId, 10));
        }
        setCards(fetchedWords);
      } catch (error) {
        console.error("Error fetching flashcards:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCards();
  }, [ids]);

  const currentCard = cards[currentIndex];
  const progress = cards.length > 0 ? ((currentIndex + 1) / cards.length) * 100 : 0;
  const isRemembered = currentCard ? rememberedCards.has(currentCard.id) : false;

  const handleFlip = () => {
    const toValue = isFlipped ? 0 : 1;
    Animated.spring(flipAnimation, {
      toValue,
      friction: 8,
      tension: 10,
      useNativeDriver: true,
    }).start();
    
    setIsFlipped(!isFlipped);
    if (!isFlipped && isAutoPlay) {
      handlePlayAudio();
    }
  };

  const handleRemember = () => {
    if (!currentCard) return;
    setRememberedCards((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(currentCard.id)) {
        newSet.delete(currentCard.id);
      } else {
        newSet.add(currentCard.id);
      }
      return newSet;
    });
  };

  const nextCard = () => {
    if (currentIndex < cards.length - 1) {
      setIsFlipped(false);
      flipAnimation.setValue(0);
      setCurrentIndex(currentIndex + 1);
    }
  };

  const prevCard = () => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      flipAnimation.setValue(0);
      setCurrentIndex(currentIndex - 1);
    }
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (evt, gestureState) => {
          return Math.abs(gestureState.dx) > 30 && Math.abs(gestureState.dy) < 30;
        },
        onPanResponderRelease: (evt, gestureState) => {
          if (gestureState.dx > 50) {
            prevCard();
          } else if (gestureState.dx < -50) {
            nextCard();
          }
        },
      }),
    [currentIndex, cards.length]
  );

  const handlePlayAudio = async () => {
    if (!currentCard) return;

    if (currentCard.audio_uri) {
      try {
        const { sound } = await Audio.Sound.createAsync(
          { uri: currentCard.audio_uri },
          { rate: speechRate, shouldCorrectPitch: true }
        );
        await sound.playAsync();
      } catch (error) {
        Speech.speak(currentCard.word, { language: 'en' });
      }
    } else {
      Speech.speak(currentCard.word, { language: 'en' });
    }
  };

  return (
    <ScreenLayout>
      <BaseHeader
        title="Flashcard"
        rightIcon="settings"
        onRightPress={() => setIsSettingsVisible(true)}
      />
      
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBar, { width: `${progress}%` }]} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <View style={styles.centerContainer}>
            <ThemedText color={COLORS.gray}>Đang tải dữ liệu...</ThemedText>
          </View>
        ) : cards.length === 0 ? (
          <View style={styles.centerContainer}>
            <ThemedText color={COLORS.gray}>Không tìm thấy thẻ nào</ThemedText>
          </View>
        ) : (
          <View style={styles.mainContainer}>
             <View style={styles.statsHeader}>
                <ThemedText weight="bold" color={COLORS.teal}>
                    Thẻ {currentIndex + 1} / {cards.length}
                </ThemedText>
                <ThemedText type="caption" color={COLORS.gray}>
                    Đã nhớ: {rememberedCards.size}
                </ThemedText>
             </View>

            <View {...panResponder.panHandlers}>
              <FlipCard 
                card={cards[currentIndex]} 
                isFlipped={isFlipped} 
                onFlip={handleFlip} 
                onPlay={handlePlayAudio}
                layout={layout}
              />
            </View>

            <View style={styles.buttonContainer}>
              <AppButton 
                title={isRemembered ? "Đã thuộc" : "Đánh dấu đã nhớ"}
                onPress={handleRemember}
                type={isRemembered ? "primary" : "outline"}
                icon={isRemembered ? "check-circle" : "check-circle"}
                size="large"
                style={styles.actionBtn}
              />

                {/* <AppButton 
                   title="Phát âm"
                   onPress={handlePlayAudio}
                   type="outline"
                   icon="volume-up"
                   style={{ flex: 1 }}
                /> */}
              <View style={styles.row}>
               
                    <AppButton 
                       title="Từ trước"
                       onPress={prevCard}
                       type="outline"
                       icon="arrow-back"
                       style={{ flex: 1.5 }}
                       disabled={currentIndex === 0}
                    />
              
              
                    <AppButton 
                       title="Tiếp theo"
                       onPress={nextCard}
                       type="primary"
                       icon="arrow-forward"
                       iconPosition="right"
                       style={{ flex: 1.5 }}
                       disabled={currentIndex === cards.length - 1}
                    />
              </View>
           {
            currentIndex === cards.length - 1 && (
              <AppButton 
                title="Bắt đầu luyện tập"
                onPress={() => router.push( { pathname: "/game", params: { ids: cards.map(card => card.id) } })}
                type="primary"
                icon="videogame-asset"
                style={{ flex: 1 }}
              />
            )
           }
            </View>
          </View>
        )}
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

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 300,
  },
  progressBarContainer: {
    height: 4,
    backgroundColor: COLORS.grayLight,
  },
  progressBar: {
    height: "100%",
    backgroundColor: COLORS.teal,
  },
  mainContainer: {
    flex: 1,
  },
  statsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonContainer: {
    width: "100%",
    gap: 12,
    marginTop: 32,
  },
  actionBtn: {
      borderRadius: 20,
  },
  row: {
      flexDirection: 'row',
      gap: 12,
  }
});