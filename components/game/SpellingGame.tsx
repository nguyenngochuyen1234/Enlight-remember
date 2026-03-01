import { COLORS } from '@/app/themes/colors';
import { commonStyles } from '@/app/themes/styles';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { ThemedText } from '@/components/ui/ThemedText';
import { Word } from '@/data/types/word.type';
import { MaterialIcons } from '@expo/vector-icons';
import confetti from 'canvas-confetti';
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import React, { useEffect, useRef, useState } from 'react';
import {
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface SpellingGameProps {
  word: Word;
  onFinish?: (isCorrect: boolean) => void;
  onClose?: () => void;
}

export const SpellingGame: React.FC<SpellingGameProps> = ({ word, onFinish, onClose }) => {
  const insets = useSafeAreaInsets();
  const [userInput, setUserInput] = useState('');
  const [isFinished, setIsFinished] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    resetGame();
  }, [word]);

  const resetGame = () => {
    setUserInput('');
    setIsFinished(false);
    setIsCorrect(false);
    setShowHint(false);
    // Play audio automatically on start
    setTimeout(() => handlePlayAudio(), 500);
  };

  const handlePlayAudio = async () => {
    if (!word) return;

    if (word.audio_uri) {
      try {
        const { sound } = await Audio.Sound.createAsync(
            { uri: word.audio_uri },
            { shouldCorrectPitch: true }
        );
        await sound.playAsync();
      } catch (error) {
        Speech.speak(word.word, { language: 'en' });
      }
    } else {
      Speech.speak(word.word, { language: 'en' });
    }
  };

  const checkAnswer = () => {
    const sanitizedInput = userInput.trim().toLowerCase();
    const sanitizedTarget = word.word.trim().toLowerCase();
    
    const correct = sanitizedInput === sanitizedTarget;
    
    setIsCorrect(correct);
    setIsFinished(true);

    if (correct && Platform.OS === 'web') {
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.6 }
      });
    }

    // Auto move to finish removed. User will click button.
  };

  const toggleHint = () => {
      setShowHint(!showHint);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <MaterialIcons name="close" size={24} color={COLORS.dark} />
          </TouchableOpacity>
          <View style={styles.headerTitleWrap}>
            <ThemedText type="h3" weight="bold">Chính tả</ThemedText>
          </View>
          <TouchableOpacity onPress={handlePlayAudio} style={styles.audioBtn}>
            <MaterialIcons name="volume-up" size={24} color={COLORS.teal} />
          </TouchableOpacity>
        </View>

        <ScrollView 
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.instructionWrap}>
             <ThemedText type="label" color={COLORS.gray} style={styles.label}>NGHE VÀ VIẾT LẠI</ThemedText>
             <TouchableOpacity style={styles.bigAudioBtn} onPress={handlePlayAudio}>
                <MaterialIcons name="volume-up" size={64} color={COLORS.teal} />
                <ThemedText type="body" weight="semibold" color={COLORS.teal}>Nghe lại</ThemedText>
             </TouchableOpacity>
          </View>

          <View style={styles.inputSection}>
             <TextInput
               ref={inputRef}
               style={[
                   commonStyles.inputBase, 
                   styles.spellingInput,
                   isFinished && isCorrect && { borderColor: COLORS.success, backgroundColor: COLORS.successLight },
                   isFinished && !isCorrect && { borderColor: COLORS.error, backgroundColor: COLORS.errorLight }
               ]}
               placeholder="Nhập từ bạn nghe được..."
               placeholderTextColor={COLORS.gray}
               value={userInput}
               onChangeText={setUserInput}
               autoFocus
               autoCapitalize="none"
               autoCorrect={false}
               editable={!isFinished}
               onSubmitEditing={checkAnswer}
             />
          </View>

          {isFinished && (
              <View style={styles.feedbackArea}>
                <ThemedText 
                    type="h3" 
                    weight="bold" 
                    color={isCorrect ? COLORS.success : COLORS.error}
                >
                    {isCorrect ? "Tuyệt vời!" : "Chưa chính xác"}
                </ThemedText>
                {!isCorrect && (
                    <ThemedText weight="semibold" style={styles.correctWord}>
                        Đáp án: {word.word}
                    </ThemedText>
                )}
              </View>
          )}

          <TouchableOpacity onPress={toggleHint} style={styles.hintToggle}>
              <MaterialIcons name="lightbulb-outline" size={20} color={COLORS.warning} />
              <ThemedText type="body" weight="semibold" color={COLORS.warning}>
                  {showHint ? "Ẩn gợi ý" : "Xem gợi ý"}
              </ThemedText>
          </TouchableOpacity>

          {showHint && (
              <AppCard variant="outlined" padding={16} borderRadius={20} style={styles.hintCard}>
                  <ThemedText type="body" weight="medium" align="center">{word.definition}</ThemedText>
              </AppCard>
          )}
          
          <View style={styles.footer}>
             {!isFinished ? (
               <AppButton 
                 title="Kiểm tra"
                 onPress={checkAnswer}
                 disabled={!userInput.trim()}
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
                     resetGame();
                   }
                 }}
                 type={isCorrect ? "primary" : "outline"}
                 size="large"
                 borderRadius={16}
               />
             )}
          </View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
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
  audioBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.tealLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 24,
    paddingBottom: 40,
  },
  instructionWrap: {
    alignItems: 'center',
    marginBottom: 40,
  },
  label: {
    marginBottom: 24,
    letterSpacing: 1,
  },
  bigAudioBtn: {
    alignItems: 'center',
    gap: 12,
  },
  inputSection: {
    marginBottom: 24,
  },
  spellingInput: {
      fontSize: 24,
      textAlign: 'center',
      height: 80,
      fontWeight: 'bold',
  },
  feedbackArea: {
    alignItems: 'center',
    marginBottom: 24,
    gap: 8,
  },
  correctWord: {
      fontSize: 18,
  },
  hintToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 16,
  },
  hintCard: {
      backgroundColor: COLORS.white,
      marginBottom: 32,
  },
  footer: {
      marginTop: 'auto',
  }
});
