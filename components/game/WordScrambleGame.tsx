import { COLORS } from '@/app/themes/colors';
import { AppButton } from '@/components/ui/AppButton';
import { ThemedText } from '@/components/ui/ThemedText';
import { Word } from '@/data/types/word.type';
import { MaterialIcons } from '@expo/vector-icons';
import confetti from 'canvas-confetti';
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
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

    // Split word into chunks of 2-3 characters (except spaces)
    const chunks: string[] = [];
    let i = 0;
    const text = word.word;
    
    while (i < text.length) {
      if (text[i] === ' ') {
        chunks.push(' ');
        i++;
      } else {
        // Randomly pick size 2 or 3
        let size = Math.floor(Math.random() * 2) + 2;
        
        // Ensure we don't grab a space in the chunk
        let possibleChunk = text.substr(i, size);
        let spaceIndex = possibleChunk.indexOf(' ');
        
        if (spaceIndex !== -1) {
          // If there is a space, only take up to the space
          chunks.push(text.substr(i, spaceIndex));
          i += spaceIndex;
        } else {
          // If it's near the end, and only 1 letter would be left, take all
          if (i + size >= text.length - 1 && i + size < text.length) {
            chunks.push(text.substr(i));
            i = text.length;
          } else {
            chunks.push(possibleChunk);
            i += size;
          }
        }
      }
    }

    // Prepare chunks with unique IDs
    const chunkItems = chunks.map((chunk, index) => ({
      id: `${chunk}-${index}-${Math.random()}`,
      letter: chunk, // 'letter' here means the chunk string
    }));

    // Shuffle
    const shuffled = [...chunkItems].sort(() => 0.5 - Math.random());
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

  const playWordAudio = async () => {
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

  const checkAnswer = () => {
    const userWord = selectedLetters.map((i) => i.letter).join('');
    const correct = userWord === word.word;
    
    setIsCorrect(correct);
    setIsFinished(true);

    // Phát âm từ vựng ngay khi trả lời xong
    playWordAudio();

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
    // Re-split using same logic as useEffect
    const chunks: string[] = [];
    let i = 0;
    const text = word.word;
    while (i < text.length) {
      if (text[i] === ' ') {
        chunks.push(' ');
        i++;
      } else {
        let size = Math.floor(Math.random() * 2) + 2;
        let possibleChunk = text.substr(i, size);
        let spaceIndex = possibleChunk.indexOf(' ');
        if (spaceIndex !== -1) {
          chunks.push(text.substr(i, spaceIndex));
          i += spaceIndex;
        } else {
          if (i + size >= text.length - 1 && i + size < text.length) {
            chunks.push(text.substr(i));
            i = text.length;
          } else {
            chunks.push(possibleChunk);
            i += size;
          }
        }
      }
    }

    const chunkItems = chunks.map((chunk, index) => ({
      id: `${chunk}-${index}-${Math.random()}`,
      letter: chunk,
    }));
    
    setShuffledLetters([...chunkItems].sort(() => 0.5 - Math.random()));
    setSelectedLetters([]);
    setIsFinished(false);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.content}>
        <View style={styles.hintSection}>
          <ThemedText type="h3" weight="bold" color={COLORS.gray}>{word.definition}</ThemedText>
          {word.image_uri && (
             <Image source={{ uri: word.image_uri }} style={styles.hintImage} />
          )}
        </View>

        {/* Selected Letter Chunks */}
        <View style={styles.slotsContainer}>
          <TouchableOpacity 
             style={[
               styles.sentenceBox,
               selectedLetters.length > 0 && { borderColor: COLORS.teal, borderStyle: 'solid', backgroundColor: COLORS.tealLight },
               isFinished && isCorrect && styles.correctBox,
               isFinished && !isCorrect && styles.wrongLetterBox
             ]}
             onPress={() => {
               if (selectedLetters.length > 0 && !isFinished) {
                 const lastItem = selectedLetters[selectedLetters.length - 1];
                 handleLetterPress(lastItem, false);
               }
             }}
             disabled={isFinished || selectedLetters.length === 0}
             activeOpacity={0.7}
          >
             {selectedLetters.length === 0 ? (
               <ThemedText color={COLORS.gray} style={{ fontStyle: 'italic' }}>Chạm vào các mảnh ghép bên dưới</ThemedText>
             ) : (
               <View style={styles.sentenceTextRow}>
                 <ThemedText 
                    type="h2" 
                    weight="bold" 
                    align="center"
                    color={isFinished && !isCorrect ? COLORS.error : COLORS.teal}
                 >
                    {selectedLetters.map(i => i.letter).join('')}
                 </ThemedText>
               </View>
             )}
          </TouchableOpacity>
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
              <ThemedText color={COLORS.gray}>Đáp án: {word.word}</ThemedText>
          </View>
        )}

        {/* Shuffled Letters Pool */}
        <View style={styles.poolSection}>
          <View style={styles.poolContainer}>
            {shuffledLetters.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={item.letter === ' ' ? styles.spaceSlot : styles.letterBox}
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
               disabled={shuffledLetters.length > 0}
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
  sentenceBox: {
    minHeight: 80,
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: COLORS.grayLight,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sentenceTextRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  correctBox: {
    borderColor: COLORS.success,
    backgroundColor: COLORS.successLight,
    borderStyle: 'solid',
  },
  letterBox: {
    minWidth: 50,
    height: 60,
    paddingHorizontal: 12,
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
  spaceSlot: {
    width: 40,
    height: 60,
    backgroundColor: COLORS.white,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  selectedLetter: {
    backgroundColor: COLORS.tealLight,
    borderWidth: 2,
    borderColor: COLORS.teal,
  },
  wrongLetterBox: {
    backgroundColor: COLORS.errorLight,
    borderColor: COLORS.error,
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
