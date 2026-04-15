import { COLORS } from '@/app/themes/colors';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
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
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface QuizGameProps {
  word: Word;
  otherWords?: Word[];
  onFinish?: (isCorrect: boolean) => void;
  onClose?: () => void;
}

interface Question {
  correctWord: Word;
  options: string[]; // These are definitions
}

export const QuizGame: React.FC<QuizGameProps> = ({ word, otherWords = [], onFinish, onClose }) => {
  const insets = useSafeAreaInsets();
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [question, setQuestion] = useState<Question | null>(null);

  // Generate question when word changes
  useEffect(() => {
    if (!word) return;

    const genericDistractors = [
      'A person who travels for pleasure',
      'A place where people stay',
      'A large area of land covered with trees',
      'A structure built to span a physical obstacle',
      'An organized group of people',
      'A small piece of ground used for gardening',
      'A vehicle for traveling on water',
      'A large natural stream of water',
      'A building where objects of interest are kept',
      'A period of time during which a person is at work',
    ];
    
    // 1. Get definitions from other words
    const otherDefinitions = otherWords
      .map(w => w.definition)
      .filter(d => d && d.toLowerCase() !== word.definition.toLowerCase());
    
    // 2. Pick up to 3 random distractors from other words
    const uniqueOtherDefs = Array.from(new Set(otherDefinitions));
    let distractors = uniqueOtherDefs
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
    
    // 3. Fill with generic distractors if needed
    if (distractors.length < 3) {
      const remainingCount = 3 - distractors.length;
      const genericPool = genericDistractors.filter(
        d => d.toLowerCase() !== word.definition.toLowerCase() && 
             !distractors.some(existing => existing.toLowerCase() === d.toLowerCase())
      );
      const additional = genericPool
        .sort(() => 0.5 - Math.random())
        .slice(0, remainingCount);
      distractors = [...distractors, ...additional];
    }
    
    const options = [word.definition, ...distractors].sort(() => 0.5 - Math.random());
    
    setQuestion({
      correctWord: word,
      options,
    });
    
    setIsAnswered(false);
    setSelectedOption(null);
  }, [word, otherWords]);

  const playWordAudio = async () => {
    if (!question?.correctWord) return;
    const w = question.correctWord;
    if (w.audio_uri) {
      try {
        const { sound } = await Audio.Sound.createAsync({ uri: w.audio_uri });
        await sound.playAsync();
      } catch (error) {
        Speech.speak(w.word, { language: 'en' });
      }
    } else {
      Speech.speak(w.word, { language: 'en' });
    }
  };

  const handleSelectOption = (option: string) => {
    if (isAnswered || !question) return;

    setSelectedOption(option);
    setIsAnswered(true);

    const isCorrect = option === question.correctWord.definition;
    
    // Phát âm từ vựng ngay khi trả lời
    playWordAudio();
    
    if (isCorrect && Platform.OS === 'web') {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }

    // Auto move to finish after delay
    // We no longer auto-move to finish after delay
    // The user will click a button
  };

  const handleFinish = (isCorrect: boolean) => {
    if (onFinish) {
      onFinish(isCorrect);
    }
  };

  if (!question) return null;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.questionSection}>
          <ThemedText type="label" color={COLORS.teal} style={styles.questionLabel}>
            CHỌN ĐỊNH NGHĨA ĐÚNG
          </ThemedText>
          <ThemedText type="h1" weight="extraBold" align="center" style={styles.wordTitle}>
            {question.correctWord.word}
          </ThemedText>
          
          {question.correctWord.ipa && (
            <ThemedText type="body" color={COLORS.gray} align="center" style={styles.ipaText}>
              {question.correctWord.ipa}
            </ThemedText>
          )}

          {question.correctWord.image_uri && (
            <Image 
              source={{ uri: question.correctWord.image_uri }} 
              style={styles.wordImage}
              resizeMode="cover"
            />
          )}
        </View>

        <View style={styles.optionsContainer}>
          {question.options.map((option, index) => {
            const isCorrect = option === question.correctWord.definition;
            const isSelected = selectedOption === option;
            
            let backgroundColor = COLORS.white;
            let borderColor = COLORS.border;
            
            if (isAnswered) {
              if (isCorrect) {
                 backgroundColor = COLORS.successLight;
                 borderColor = COLORS.success;
              } else if (isSelected) {
                 backgroundColor = COLORS.errorLight;
                 borderColor = COLORS.error;
              }
            } else if (isSelected) {
               borderColor = COLORS.teal;
            }

            return (
              <AppCard
                key={index}
                variant={isSelected || (isAnswered && isCorrect) ? 'outlined' : 'flat'}
                padding={0}
                borderRadius={20}
                style={[
                    styles.optionCard,
                    { backgroundColor, borderColor },
                    isSelected && !isAnswered && { borderWidth: 2, borderColor: COLORS.teal }
                ]}
              >
                <TouchableOpacity
                  onPress={() => handleSelectOption(option)}
                  disabled={isAnswered}
                  style={styles.optionBtn}
                >
                  <View style={styles.optionContent}>
                    <ThemedText 
                        type="body" 
                        weight={isSelected ? 'bold' : 'medium'}
                        color={isAnswered && isCorrect ? COLORS.success : isAnswered && isSelected ? COLORS.error : COLORS.text}
                        style={styles.optionText}
                    >
                      {option}
                    </ThemedText>
                    {isAnswered && isCorrect && (
                      <MaterialIcons name="check-circle" size={24} color={COLORS.success} />
                    )}
                    {isAnswered && isSelected && !isCorrect && (
                      <MaterialIcons name="cancel" size={24} color={COLORS.error} />
                    )}
                  </View>
                </TouchableOpacity>
              </AppCard>
            );
          })}
        </View>

        {isAnswered && (
          <View style={styles.feedbackContainer}>
             <View style={[styles.feedbackLabel, selectedOption === question.correctWord.definition ? styles.successBg : styles.errorBg]}>
                <MaterialIcons 
                  name={selectedOption === question.correctWord.definition ? "check" : "close"} 
                  size={20} 
                  color={COLORS.white} 
                />
                <ThemedText weight="bold" color={COLORS.white}>
                  {selectedOption === question.correctWord.definition ? "Chính xác!" : "Chưa đúng rồi"}
                </ThemedText>
             </View>
             
             {selectedOption !== question.correctWord.definition && (
               <View style={styles.correctAnswerBox}>
                 <ThemedText type="caption" color={COLORS.gray}>Đáp án đúng:</ThemedText>
                 <ThemedText weight="bold" color={COLORS.success} style={{ marginTop: 4 }}>
                   {question.correctWord.definition}
                 </ThemedText>
               </View>
             )}

             <AppButton 
                title={selectedOption === question.correctWord.definition ? "Tiếp tục" : "Thử lại"}
                onPress={() => {
                  if (selectedOption === question.correctWord.definition) {
                    handleFinish(true);
                  } else {
                    setIsAnswered(false);
                    setSelectedOption(null);
                  }
                }}
                type={selectedOption === question.correctWord.definition ? "primary" : "outline"}
                style={styles.actionButton}
             />
          </View>
        )}
      </ScrollView>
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
  progressContainer: {
    flex: 1,
    marginHorizontal: 16,
  },
  progressBar: {
    height: 8,
    backgroundColor: COLORS.grayLight,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.teal,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 24,
    paddingBottom: 40,
  },
  questionSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  questionLabel: {
    marginBottom: 12,
    letterSpacing: 1,
  },
  wordTitle: {
    fontSize: 35,
    marginBottom: 4,
  },
  ipaText: {
    marginBottom: 20,
  },
  wordImage: {
    width: width - 48,
    height: 200,
    borderRadius: 24,
    marginTop: 10,
    backgroundColor: COLORS.grayLight,
  },
  optionsContainer: {
    gap: 16,
  },
  optionCard: {
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  optionBtn: {
    width: '100%',
    padding: 20,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  optionText: {
    flex: 1,
    lineHeight: 22,
  },
  feedbackContainer: {
    marginTop: 24,
    padding: 20,
    backgroundColor: COLORS.white,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  feedbackLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
    marginBottom: 16,
  },
  successBg: {
    backgroundColor: COLORS.success,
  },
  errorBg: {
    backgroundColor: COLORS.error,
  },
  correctAnswerBox: {
    alignItems: 'center',
    marginBottom: 20,
  },
  actionButton: {
    width: '100%',
  },
});
