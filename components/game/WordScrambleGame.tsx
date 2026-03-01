import { COLORS } from '@/app/themes/colors';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { ThemedText } from '@/components/ui/ThemedText';
import { Word } from '@/data/types/word.type';
import { MaterialIcons } from '@expo/vector-icons';
import confetti from 'canvas-confetti';
import React, { useEffect, useState } from 'react';
import {
    Dimensions,
    Image,
    Platform,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface WordScrambleGameProps {
  word: Word;
  onFinish?: (isCorrect: boolean) => void;
  onClose?: () => void;
}

export const WordScrambleGame: React.FC<WordScrambleGameProps> = ({ word, onFinish, onClose }) => {
  const insets = useSafeAreaInsets();
  const [shuffledLetters, setShuffledLetters] = useState<{ id: string; letter: string }[]>([]);
  const [selectedLetters, setSelectedLetters] = useState<{ id: string; letter: string }[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  useEffect(() => {
    if (!word) return;

    // Prepare letters with unique IDs to handle duplicate letters in a word
    const letters = word.word.split('').map((char, index) => ({
      id: `${char}-${index}-${Math.random()}`,
      letter: char,
    }));

    // Shuffle
    const shuffled = [...letters].sort(() => 0.5 - Math.random());
    setShuffledLetters(shuffled);
    setSelectedLetters([]);
    setIsFinished(false);
    setIsCorrect(false);
  }, [word]);

  const handleLetterPress = (item: { id: string; letter: string }, fromPool: boolean) => {
    if (isFinished) return;

    if (fromPool) {
      // Move from pool to selected
      setShuffledLetters((prev) => prev.filter((i) => i.id !== item.id));
      setSelectedLetters((prev) => [...prev, item]);
    } else {
      // Move from selected back to pool
      setSelectedLetters((prev) => prev.filter((i) => i.id !== item.id));
      setShuffledLetters((prev) => [...prev, item]);
    }
  };

  const checkAnswer = () => {
    const userWord = selectedLetters.map((i) => i.letter).join('');
    const correct = userWord === word.word;
    
    setIsCorrect(correct);
    setIsFinished(true);

    if (correct && Platform.OS === 'web') {
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.6 }
      });
    }

    // We no longer auto-call onFinish if incorrect, or we let the UI handle it
    // Usually onFinish is called to move to NEXT game/word.
    // If we want them to RETRY, we don't call onFinish(false) yet to move away.
  };

  const resetWord = () => {
    const letters = word.word.split('').map((char, index) => ({
        id: `${char}-${index}-${Math.random()}`,
        letter: char,
      }));
      setShuffledLetters([...letters].sort(() => 0.5 - Math.random()));
      setSelectedLetters([]);
      setIsFinished(false);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
          <MaterialIcons name="close" size={24} color={COLORS.dark} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <ThemedText type="h3" weight="bold">Sắp xếp từ</ThemedText>
        </View>
        <TouchableOpacity onPress={resetWord} style={styles.refreshBtn}>
          <MaterialIcons name="refresh" size={24} color={COLORS.teal} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.hintSection}>
          <ThemedText type="label" color={COLORS.gray} style={styles.hintLabel}>GỢI Ý</ThemedText>
          <AppCard variant="outlined" padding={16} borderRadius={20} style={styles.hintCard}>
             <ThemedText type="h3" weight="semibold" align="center">{word.definition}</ThemedText>
             {word.image_uri && (
                <Image source={{ uri: word.image_uri }} style={styles.hintImage} />
             )}
          </AppCard>
        </View>

        {/* Selected Letters Slots */}
        <View style={styles.slotsContainer}>
          <View style={styles.lettersRow}>
            {selectedLetters.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.letterBox, styles.selectedLetter]}
                onPress={() => handleLetterPress(item, false)}
                disabled={isFinished}
              >
                <ThemedText type="h2" weight="bold" color={COLORS.teal}>{item.letter}</ThemedText>
              </TouchableOpacity>
            ))}
            {/* Empty slots for remaining letters */}
            {Array.from({ length: word.word.length - selectedLetters.length }).map((_, i) => (
              <View key={`empty-${i}`} style={styles.emptySlot} />
            ))}
          </View>
        </View>

        {/* Feedback Area */}
        {isFinished && (
          <View style={styles.feedbackArea}>
              <MaterialIcons 
                name={isCorrect ? "check-circle" : "cancel"} 
                size={48} 
                color={isCorrect ? COLORS.success : COLORS.error} 
              />
              <ThemedText 
                type="h3" 
                weight="bold" 
                color={isCorrect ? COLORS.success : COLORS.error}
              >
                {isCorrect ? "Chính xác!" : "Chưa đúng rồi"}
              </ThemedText>
              {!isCorrect && (
                  <ThemedText color={COLORS.gray}>Đáp án: {word.word}</ThemedText>
              )}
          </View>
        )}

        {/* Shuffled Letters Pool */}
        <View style={styles.poolSection}>
          <View style={styles.poolContainer}>
            {shuffledLetters.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.letterBox}
                onPress={() => handleLetterPress(item, true)}
                disabled={isFinished}
              >
                <ThemedText type="h2" weight="bold">{item.letter}</ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.footer}>
           {!isFinished ? (
             <AppButton 
               title="Kiểm tra"
               onPress={checkAnswer}
               disabled={selectedLetters.length !== word.word.length}
               type="primary"
               size="large"
               borderRadius={16}
             />
           ) : (
             <AppButton 
               title={isCorrect ? "Tiếp tục" : "Thử lại"}
               onPress={() => {
                 if (isCorrect) {
                   onFinish?.(true);
                 } else {
                   resetWord();
                 }
               }}
               type={isCorrect ? "primary" : "outline"}
               size="large"
               borderRadius={16}
             />
           )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.screenBg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.grayLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleWrap: {
    flex: 1,
    alignItems: 'center',
  },
  refreshBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.tealLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    padding: 24,
  },
  hintSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  hintLabel: {
    marginBottom: 12,
    letterSpacing: 1,
  },
  hintCard: {
     width: '100%',
     alignItems: 'center',
     backgroundColor: COLORS.white,
  },
  hintImage: {
    width: '100%',
    height: 120,
    borderRadius: 16,
    marginTop: 16,
    resizeMode: 'cover',
  },
  slotsContainer: {
    marginBottom: 40,
    minHeight: 80,
    justifyContent: 'center',
  },
  lettersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  letterBox: {
    width: 50,
    height: 60,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedLetter: {
    backgroundColor: COLORS.tealLight,
    borderWidth: 2,
    borderColor: COLORS.teal,
  },
  emptySlot: {
    width: 50,
    height: 60,
    borderRadius: 12,
    backgroundColor: COLORS.grayLight,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
  },
  feedbackArea: {
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
  },
  poolSection: {
    flex: 1,
    justifyContent: 'center',
  },
  poolContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  footer: {
      marginTop: 'auto',
  }
});
